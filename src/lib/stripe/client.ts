import Stripe from 'stripe';

// Fall back to a placeholder so builds/environments without the key don't crash
// at module load — API calls will still fail loudly if the real key is missing.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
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
