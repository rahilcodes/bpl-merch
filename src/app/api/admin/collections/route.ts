import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { collections } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';
import { slugify } from '@/lib/admin/product-helpers';

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const { name, slug, description, imageUrl, teamId, isActive, isFeatured, sortOrder } = body;

    if (!name) {
      return NextResponse.json({ error: 'Collection name is required' }, { status: 400 });
    }

    const finalSlug = slugify(slug || name);
    const existing = await db.select({ id: collections.id }).from(collections).where(eq(collections.slug, finalSlug));
    if (existing.length > 0) {
      return NextResponse.json({ error: `Slug "${finalSlug}" is already taken.` }, { status: 409 });
    }

    const [collection] = await db.insert(collections).values({
      name,
      slug: finalSlug,
      description: description || null,
      imageUrl: imageUrl || null,
      teamId: teamId || null,
      isActive: isActive ?? true,
      isFeatured: isFeatured ?? false,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    }).returning();

    return NextResponse.json({ collection }, { status: 201 });
  } catch (error) {
    console.error('Collection creation error:', error);
    return NextResponse.json({ error: 'Failed to create collection' }, { status: 500 });
  }
}
