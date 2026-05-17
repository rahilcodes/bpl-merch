import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getOrderById } from '@/lib/db/queries';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Order Placed | BPL Shop',
};

interface SuccessPageProps {
  searchParams: { orderId?: string };
}

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const { orderId } = searchParams;

  if (!orderId) {
    redirect('/shop');
  }

  const order = await getOrderById(orderId);

  if (!order) {
    redirect('/shop');
  }

  return (
    <div className="bg-background min-h-[80vh] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-card border border-border rounded-3xl p-8 sm:p-10 text-center shadow-xl relative overflow-hidden animate-slide-up">
        {/* Decorative background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-accent/20 rounded-full blur-[80px] pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <h1 className="font-display text-3xl font-bold mb-2 text-foreground">
            Order Confirmed!
          </h1>
          <p className="text-muted-foreground mb-8">
            Thank you for your purchase, {order.customerName.split(' ')[0]}.
          </p>

          <div className="w-full bg-muted/50 rounded-2xl p-6 mb-8 text-left border border-border/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center shadow-sm">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Order Number</p>
                <p className="font-mono text-foreground font-medium">{order.orderNumber}</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border/50 text-sm text-muted-foreground">
              <p>
                We've sent a confirmation email to <span className="font-medium text-foreground">{order.customerEmail}</span>.
              </p>
              <p>
                {order.isPreorder 
                  ? "Since this order contains pre-order items, you will receive production updates and an invoice closer to the shipping date."
                  : "We're preparing your order. You will be contacted shortly with your invoice and shipping details."}
              </p>
            </div>
          </div>

          <Button asChild className="w-full h-12 text-base font-medium group">
            <Link href="/shop">
              Continue Shopping
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
