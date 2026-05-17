'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronLeft, Lock, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, total, itemCount, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="bg-background min-h-screen pt-12 pb-24 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">You need items in your cart to checkout.</p>
          <Button asChild><Link href="/shop">Go to Shop</Link></Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      contact: {
        email: formData.get('email'),
        phone: formData.get('phone'),
      },
      shipping: {
        fullName: formData.get('fullName'),
        line1: formData.get('line1'),
        line2: formData.get('line2'),
        city: formData.get('city'),
        state: formData.get('state'),
        postalCode: formData.get('postalCode'),
        country: formData.get('country'),
      },
      items: items,
      totals: {
        subtotal,
        total,
      }
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Failed to place order');
      }

      toast.success('Order placed successfully!');
      router.push(`/checkout/success?orderId=${result.orderId}`);
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/cart" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> Return to Cart
        </Link>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-12">
          {/* Left Column - Forms */}
          <div className="lg:col-span-7 space-y-10">
            
            {/* Contact Info */}
            <section>
              <h2 className="text-2xl font-display mb-4">Contact Information</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input type="email" id="email" name="email" required placeholder="you@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number (Optional)</Label>
                  <Input type="tel" id="phone" name="phone" placeholder="(555) 555-5555" />
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section>
              <h2 className="text-2xl font-display mb-4">Shipping Address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="country">Country/Region</Label>
                  <select 
                    id="country" 
                    name="country" 
                    required 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="UK">United Kingdom</option>
                  </select>
                </div>
                
                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input type="text" id="fullName" name="fullName" required placeholder="Jane Doe" />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="line1">Address</Label>
                  <Input type="text" id="line1" name="line1" required placeholder="123 Main St" />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="line2">Apartment, suite, etc. (optional)</Label>
                  <Input type="text" id="line2" name="line2" placeholder="Apt 4B" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input type="text" id="city" name="city" required placeholder="Chicago" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input type="text" id="state" name="state" required placeholder="IL" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">ZIP Code</Label>
                    <Input type="text" id="postalCode" name="postalCode" required placeholder="60601" />
                  </div>
                </div>
              </div>
            </section>

            {/* Payment Info */}
            <section>
              <h2 className="text-2xl font-display mb-4">Payment</h2>
              <div className="p-4 border border-border rounded-xl bg-muted/20 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg">Secure "Pay Later" Checkout</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  This is a test environment. No credit card is required. By completing this order, you agree to pay via invoice once we contact you.
                </p>
              </div>
            </section>
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-5">
            <div className="border border-border rounded-2xl bg-muted/10 p-6 lg:sticky lg:top-24">
              <h2 className="font-semibold text-xl mb-6">Order Summary</h2>
              
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 mb-6">
                {items.map((item) => (
                  <div key={item.variantId} className="flex gap-4">
                    <div className="relative w-16 h-16 shrink-0 bg-muted border border-border rounded-lg overflow-hidden">
                      {item.imageUrl && <img src={item.imageUrl} alt={item.productName} className="object-cover w-full h-full" />}
                      <span className="absolute -top-2 -right-2 w-5 h-5 bg-muted-foreground text-background flex items-center justify-center text-[10px] rounded-full z-10 border-2 border-background font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-semibold leading-tight line-clamp-2">{item.productName}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">
                        {item.variantSize} {item.variantColor && `/ ${item.variantColor}`}
                      </p>
                    </div>
                    <div className="text-sm font-medium">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-sm mb-6 border-t border-border pt-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-muted-foreground text-xs italic">Free (Test)</span>
                </div>
                <div className="pt-4 border-t border-border flex justify-between items-center">
                  <span className="font-bold text-base">Total</span>
                  <span className="font-bold text-2xl">${total.toFixed(2)}</span>
                </div>
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-base bg-primary hover:bg-primary/90 text-primary-foreground">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Complete Order (Pay Later) <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
