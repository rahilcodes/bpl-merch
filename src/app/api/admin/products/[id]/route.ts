import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { products, productVariants, productImages } from '@/lib/db/schema';
import { eq, and, ne, inArray } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';
import { slugify, normalizeTags, resolveCategoryId, validatePrices } from '@/lib/admin/product-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const product = await db.select().from(products).where(eq(products.id, id)).then(r => r[0]);
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const body = await request.json();
    const {
      name, slug, description, basePrice, compareAtPrice,
      teamId, status, isPreorder, isFeatured, isLimitedEdition,
      estimatedShipDate, category, tags, sizes = [], images = [],
    } = body;

    if (!name || !basePrice) {
      return NextResponse.json({ error: 'Name and base price are required' }, { status: 400 });
    }

    const priceError = validatePrices(basePrice, compareAtPrice);
    if (priceError) {
      return NextResponse.json({ error: priceError }, { status: 400 });
    }

    const finalSlug = slugify(slug || name);
    if (!finalSlug) {
      return NextResponse.json({ error: 'Slug cannot be empty' }, { status: 400 });
    }

    // Check the product exists
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, id));
    if (!existing.length) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Slug must not collide with another product
    const slugConflict = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, finalSlug), ne(products.id, id)));
    if (slugConflict.length > 0) {
      return NextResponse.json({ error: `Slug "${finalSlug}" is already used by another product.` }, { status: 409 });
    }

    const categoryId = await resolveCategoryId(category);

    // Update product
    const [updated] = await db
      .update(products)
      .set({
        name,
        slug: finalSlug,
        description: description || null,
        basePrice,
        compareAtPrice: compareAtPrice || null,
        teamId: teamId || null,
        ...(categoryId ? { categoryId } : {}),
        ...(typeof category === 'string' && category ? { category } : {}),
        status,
        isPreorder: isPreorder ?? false,
        isFeatured: isFeatured ?? false,
        isLimitedEdition: isLimitedEdition ?? false,
        estimatedShipDate: estimatedShipDate || null,
        tags: normalizeTags(tags),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    // Sync variants without wiping stock or cascade-deleting cart items:
    // update kept sizes, insert new ones, remove only the sizes that were deleted.
    if (Array.isArray(sizes) && sizes.length > 0) {
      const existingVariants = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, id));

      const existingBySize = new Map(existingVariants.filter(v => v.size).map(v => [v.size as string, v]));
      const keptSizes = new Set<string>(sizes);

      for (let idx = 0; idx < sizes.length; idx++) {
        const size = sizes[idx];
        const current = existingBySize.get(size);
        if (current) {
          await db
            .update(productVariants)
            .set({
              price: basePrice,
              compareAtPrice: compareAtPrice || null,
              isAvailable: true,
              sortOrder: idx,
              updatedAt: new Date(),
            })
            .where(eq(productVariants.id, current.id));
        } else {
          await db.insert(productVariants).values({
            productId: id,
            sku: `${finalSlug.toUpperCase().replace(/-/g, '')}-${size.replace(/\s+/g, '-').toUpperCase()}`,
            size,
            price: basePrice,
            compareAtPrice: compareAtPrice || null,
            stockQuantity: isPreorder ? 999 : 50,
            isAvailable: true,
            sortOrder: idx,
          });
        }
      }

      const removedIds = existingVariants
        .filter(v => !v.size || !keptSizes.has(v.size))
        .map(v => v.id);
      if (removedIds.length > 0) {
        await db.delete(productVariants).where(inArray(productVariants.id, removedIds));
      }
    }

    // Re-sync images (no FK dependents, safe to recreate)
    await db.delete(productImages).where(eq(productImages.productId, id));
    if (images.length > 0) {
      const imageInserts = images.map((url: string, idx: number) => ({
        productId: id,
        url,
        isPrimary: idx === 0,
        sortOrder: idx,
      }));
      await db.insert(productImages).values(imageInserts);
    }

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error('Product update error:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, id));
    if (!existing.length) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Variants are cascade-deleted by the FK constraint
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Product delete error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
