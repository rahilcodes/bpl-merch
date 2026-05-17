import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { orders, orderItems } from '@/lib/db/schema';
import { randomBytes } from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { contact, shipping, items, totals } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Generate a unique order number (e.g., BPL-XXXXXX)
    const orderNumber = `BPL-${randomBytes(3).toString('hex').toUpperCase()}`;

    // Determine if order contains preorders
    const isPreorder = items.some((item: any) => item.isPreorder);

    // Insert order
    const [newOrder] = await db.insert(orders).values({
      orderNumber,
      status: 'pending',
      paymentStatus: 'pending',
      shippingStatus: 'not_shipped',
      subtotal: String(totals.subtotal),
      discountAmount: '0',
      shippingAmount: '0', // Adjust if you add shipping calculations
      taxAmount: '0',
      total: String(totals.total),
      shippingAddress: shipping,
      customerEmail: contact.email,
      customerName: shipping.fullName,
      customerPhone: contact.phone || null,
      isPreorder,
    }).returning({ id: orders.id });

    // Insert order items
    const orderItemsData = items.map((item: any) => ({
      orderId: newOrder.id,
      productId: item.productId,
      variantId: item.variantId === item.productId ? null : item.variantId,
      productName: item.productName,
      variantSku: item.variantSku || `${item.productId}-${item.variantSize || 'NA'}`,
      variantSize: item.variantSize,
      variantColor: item.variantColor,
      imageUrl: item.imageUrl,
      quantity: item.quantity,
      unitPrice: String(item.price),
      totalPrice: String(item.price * item.quantity),
    }));

    await db.insert(orderItems).values(orderItemsData);

    return NextResponse.json({ success: true, orderId: newOrder.id });

  } catch (error: any) {
    console.error('Checkout API Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create order' }, { status: 500 });
  }
}
