import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { shippingRules } from '@/lib/db/schema';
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

    const [rule] = await db.update(shippingRules).set(updates).where(eq(shippingRules.id, id)).returning();
    if (!rule) return NextResponse.json({ error: 'Shipping rule not found' }, { status: 404 });
    return NextResponse.json({ rule });
  } catch (error) {
    console.error('Shipping rule update error:', error);
    return NextResponse.json({ error: 'Failed to update shipping rule' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const [deleted] = await db.delete(shippingRules).where(eq(shippingRules.id, id)).returning({ id: shippingRules.id });
    if (!deleted) return NextResponse.json({ error: 'Shipping rule not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Shipping rule delete error:', error);
    return NextResponse.json({ error: 'Failed to delete shipping rule' }, { status: 500 });
  }
}
