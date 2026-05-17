import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { products, productVariants, productImages } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: RouteParams) {
  const { id } = await params;
  const product = await db.select().from(products).where(eq(products.id, id)).then(r => r[0]);
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  try {
    const body = await request.json();
    const {
      name, slug, description, basePrice, compareAtPrice,
      teamId, status, isPreorder, isFeatured, isLimitedEdition,
      estimatedShipDate, sizes = [], images = [],
    } = body;

    if (!name || !basePrice) {
      return NextResponse.json({ error: 'Name and base price are required' }, { status: 400 });
    }

    // Check the product exists
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, id));
    if (!existing.length) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Update product
    const [updated] = await db
      .update(products)
      .set({
        name,
        slug,
        description: description || null,
        basePrice,
        compareAtPrice: compareAtPrice || null,
        teamId: teamId || null,
        status,
        isPreorder: isPreorder ?? false,
        isFeatured: isFeatured ?? false,
        isLimitedEdition: isLimitedEdition ?? false,
        estimatedShipDate: estimatedShipDate || null,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    // Re-sync variants: delete old, insert new
    if (sizes.length > 0) {
      await db.delete(productVariants).where(eq(productVariants.productId, id));
      const variantInserts = sizes.map((size: string, idx: number) => ({
        productId: id,
        sku: `${slug.toUpperCase().replace(/-/g, '')}-${size.replace(/\s+/g, '-').toUpperCase()}`,
        size,
        price: basePrice,
        compareAtPrice: compareAtPrice || null,
        stockQuantity: isPreorder ? 999 : 50,
        isAvailable: true,
        sortOrder: idx,
      }));
      await db.insert(productVariants).values(variantInserts);
    }

    // Re-sync images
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
