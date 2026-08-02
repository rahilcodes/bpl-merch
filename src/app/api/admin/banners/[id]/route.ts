import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { banners } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const body = await request.json();
    const updates: Partial<{ isActive: boolean; updatedAt: Date }> = { updatedAt: new Date() };
    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;

    const [banner] = await db.update(banners).set(updates).where(eq(banners.id, id)).returning();
    if (!banner) return NextResponse.json({ error: 'Banner not found' }, { status: 404 });
    return NextResponse.json({ banner });
  } catch (error) {
    console.error('Banner update error:', error);
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const [deleted] = await db.delete(banners).where(eq(banners.id, id)).returning({ id: banners.id });
    if (!deleted) return NextResponse.json({ error: 'Banner not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Banner delete error:', error);
    return NextResponse.json({ error: 'Failed to delete banner' }, { status: 500 });
  }
}
