import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { coupons } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const {
      code, description, discountType, discountValue,
      minimumOrderAmount, maximumDiscountAmount, usageLimit,
      isActive, startsAt, expiresAt,
    } = body;

    if (!code || !discountType || !discountValue) {
      return NextResponse.json({ error: 'Code, discount type and value are required' }, { status: 400 });
    }
    if (!['percentage', 'fixed'].includes(discountType)) {
      return NextResponse.json({ error: 'Invalid discount type' }, { status: 400 });
    }
    const value = Number(discountValue);
    if (!Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ error: 'Discount value must be a positive number' }, { status: 400 });
    }
    if (discountType === 'percentage' && value > 100) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 100%' }, { status: 400 });
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const existing = await db.select({ id: coupons.id }).from(coupons).where(eq(coupons.code, normalizedCode));
    if (existing.length > 0) {
      return NextResponse.json({ error: `Coupon code "${normalizedCode}" already exists.` }, { status: 409 });
    }

    const [coupon] = await db.insert(coupons).values({
      code: normalizedCode,
      description: description || null,
      discountType,
      discountValue: String(value),
      minimumOrderAmount: minimumOrderAmount ? String(minimumOrderAmount) : null,
      maximumDiscountAmount: maximumDiscountAmount ? String(maximumDiscountAmount) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      isActive: isActive ?? true,
      startsAt: startsAt ? new Date(startsAt) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    }).returning();

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    console.error('Coupon creation error:', error);
    return NextResponse.json({ error: 'Failed to create coupon' }, { status: 500 });
  }
}
