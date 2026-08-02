import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { coupons } from '@/lib/db/schema';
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

    const [coupon] = await db.update(coupons).set(updates).where(eq(coupons.id, id)).returning();
    if (!coupon) return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    return NextResponse.json({ coupon });
  } catch (error) {
    console.error('Coupon update error:', error);
    return NextResponse.json({ error: 'Failed to update coupon' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const [deleted] = await db.delete(coupons).where(eq(coupons.id, id)).returning({ id: coupons.id });
    if (!deleted) return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Coupon delete error:', error);
    return NextResponse.json({ error: 'Failed to delete coupon' }, { status: 500 });
  }
}
