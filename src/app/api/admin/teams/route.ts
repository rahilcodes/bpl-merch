import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { teams } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';
import { slugify } from '@/lib/admin/product-helpers';

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const { name, slug, city, abbreviation, primaryColor, secondaryColor, logoUrl, bannerUrl, description, isActive, sortOrder } = body;

    if (!name) {
      return NextResponse.json({ error: 'Team name is required' }, { status: 400 });
    }

    const finalSlug = slugify(slug || name);
    const existing = await db.select({ id: teams.id }).from(teams).where(eq(teams.slug, finalSlug));
    if (existing.length > 0) {
      return NextResponse.json({ error: `Slug "${finalSlug}" is already taken.` }, { status: 409 });
    }

    const [team] = await db.insert(teams).values({
      name,
      slug: finalSlug,
      city: city || null,
      abbreviation: abbreviation || null,
      primaryColor: primaryColor || null,
      secondaryColor: secondaryColor || null,
      logoUrl: logoUrl || null,
      bannerUrl: bannerUrl || null,
      description: description || null,
      isActive: isActive ?? true,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    }).returning();

    return NextResponse.json({ team }, { status: 201 });
  } catch (error) {
    console.error('Team creation error:', error);
    return NextResponse.json({ error: 'Failed to create team' }, { status: 500 });
  }
}
