import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
  typescript: true,
});

export const STRIPE_CURRENCY = 'usd';

export function formatStripeAmount(amount: number): number {
  return Math.round(amount * 100);
}

export function parseStripeAmount(amount: number): number {
  return amount / 100;
}
