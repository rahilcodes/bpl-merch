import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { products, productVariants, productImages } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';
import { slugify, normalizeTags, resolveCategoryId, validatePrices } from '@/lib/admin/product-helpers';

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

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

    // Check slug uniqueness
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.slug, finalSlug));
    if (existing.length > 0) {
      return NextResponse.json({ error: `Slug "${finalSlug}" is already taken. Please use a different name.` }, { status: 409 });
    }

    const categoryId = await resolveCategoryId(category);

    const [product] = await db.insert(products).values({
      name,
      slug: finalSlug,
      description: description || null,
      basePrice,
      compareAtPrice: compareAtPrice || null,
      teamId: teamId || null,
      categoryId,
      category: typeof category === 'string' && category ? category : 'jerseys',
      status,
      isPreorder: isPreorder ?? false,
      isFeatured: isFeatured ?? false,
      isLimitedEdition: isLimitedEdition ?? false,
      estimatedShipDate: estimatedShipDate || null,
      tags: normalizeTags(tags),
      totalSold: 0,
    }).returning();

    // Create variants for each size
    if (sizes.length > 0) {
      const variantInserts = sizes.map((size: string, idx: number) => ({
        productId: product.id,
        sku: `${finalSlug.toUpperCase().replace(/-/g, '')}-${size.replace(/\s+/g, '-').toUpperCase()}`,
        size,
        price: basePrice,
        compareAtPrice: compareAtPrice || null,
        stockQuantity: isPreorder ? 999 : 50,
        isAvailable: true,
        sortOrder: idx,
      }));
      await db.insert(productVariants).values(variantInserts);
    }

    if (images.length > 0) {
      const imageInserts = images.map((url: string, idx: number) => ({
        productId: product.id,
        url,
        isPrimary: idx === 0,
        sortOrder: idx,
      }));
      await db.insert(productImages).values(imageInserts);
    }

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Product creation error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const allProducts = await db.select().from(products).orderBy(desc(products.createdAt));
  return NextResponse.json({ products: allProducts });
}
