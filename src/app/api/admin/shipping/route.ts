import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { shippingRules } from '@/lib/db/schema';
import { requireAdmin } from '@/lib/auth/admin';

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const { name, description, price, minimumOrderAmount, estimatedDays, isActive, isFreeShipping, freeShippingThreshold, sortOrder } = body;

    if (!name) {
      return NextResponse.json({ error: 'Shipping rule name is required' }, { status: 400 });
    }
    const priceNum = Number(price ?? 0);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      return NextResponse.json({ error: 'Price must be zero or a positive number' }, { status: 400 });
    }

    const [rule] = await db.insert(shippingRules).values({
      name,
      description: description || null,
      price: String(priceNum),
      minimumOrderAmount: minimumOrderAmount ? String(minimumOrderAmount) : null,
      estimatedDays: estimatedDays || null,
      isActive: isActive ?? true,
      isFreeShipping: isFreeShipping ?? false,
      freeShippingThreshold: freeShippingThreshold ? String(freeShippingThreshold) : null,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    }).returning();

    return NextResponse.json({ rule }, { status: 201 });
  } catch (error) {
    console.error('Shipping rule creation error:', error);
    return NextResponse.json({ error: 'Failed to create shipping rule' }, { status: 500 });
  }
}
