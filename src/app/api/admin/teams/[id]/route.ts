import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { teams } from '@/lib/db/schema';
import { eq, and, ne } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';
import { slugify } from '@/lib/admin/product-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const body = await request.json();
    const { name, slug, city, abbreviation, primaryColor, secondaryColor, logoUrl, bannerUrl, description, isActive, sortOrder } = body;

    if (!name) {
      return NextResponse.json({ error: 'Team name is required' }, { status: 400 });
    }

    const existing = await db.select({ id: teams.id }).from(teams).where(eq(teams.id, id));
    if (!existing.length) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    const finalSlug = slugify(slug || name);
    const conflict = await db
      .select({ id: teams.id })
      .from(teams)
      .where(and(eq(teams.slug, finalSlug), ne(teams.id, id)));
    if (conflict.length > 0) {
      return NextResponse.json({ error: `Slug "${finalSlug}" is already used by another team.` }, { status: 409 });
    }

    const [team] = await db.update(teams).set({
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
      updatedAt: new Date(),
    }).where(eq(teams.id, id)).returning();

    return NextResponse.json({ team });
  } catch (error) {
    console.error('Team update error:', error);
    return NextResponse.json({ error: 'Failed to update team' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const existing = await db.select({ id: teams.id }).from(teams).where(eq(teams.id, id));
    if (!existing.length) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Products/collections/batches referencing this team are set to null by FK rules
    await db.delete(teams).where(eq(teams.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Team delete error:', error);
    return NextResponse.json({ error: 'Failed to delete team' }, { status: 500 });
  }
}
