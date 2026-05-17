import { type NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe } from '@/lib/stripe/client';
import { db } from '@/lib/db/client';
import { orders } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';

export const dynamic = 'force-dynamic';

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata?.orderId;
  if (!orderId) return;

  await db
    .update(orders)
    .set({
      paymentStatus: 'paid',
      status: 'confirmed',
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata?.orderId;
  if (!orderId) return;

  await db
    .update(orders)
    .set({
      paymentStatus: 'failed',
      status: 'cancelled',
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId;
  if (!orderId) return;

  await db
    .update(orders)
    .set({
      paymentStatus: 'paid',
      status: 'confirmed',
      stripePaymentIntentId: session.payment_intent as string,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));
}

async function handleRefundCreated(refund: Stripe.Refund) {
  const paymentIntentId = refund.payment_intent as string;
  if (!paymentIntentId) return;

  const isFullRefund = refund.status === 'succeeded';

  await db
    .update(orders)
    .set({
      paymentStatus: isFullRefund ? 'refunded' : 'partially_refunded',
      status: isFullRefund ? 'refunded' : 'confirmed',
      updatedAt: new Date(),
    })
    .where(eq(orders.stripePaymentIntentId, paymentIntentId));
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook signature verification failed';
    console.error('Webhook signature verification failed:', message);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'charge.refunded':
      case 'refund.created':
        await handleRefundCreated(event.data.object as Stripe.Refund);
        break;

      default:
        // Ignore unhandled event types
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Webhook handler error:', err);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
