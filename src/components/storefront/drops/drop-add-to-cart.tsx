'use client';

import { useState } from 'react';
import { ShoppingBag, Clock, BellRing, Ban, Loader2, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/hooks/use-cart';
import { toast } from 'sonner';
import { WaitlistModal } from './waitlist-modal';

type DropStatus = 'scheduled' | 'live' | 'sold_out' | 'ended';

interface DropAddToCartProps {
  status: DropStatus;
  dropSlug: string;
  productId: string;
  productName: string;
  price: number;
  isPreorder: boolean;
  imageUrl?: string;
  inventoryRemaining?: number | null;
  /** Drop opens at (ISO string) – used in "Coming Soon" button label */
  startTime?: string;
}

export function DropAddToCartButton({
  status,
  dropSlug,
  productId,
  productName,
  price,
  isPreorder,
  imageUrl,
  inventoryRemaining,
}: DropAddToCartProps) {
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const addItem = useCartStore(s => s.addItem);

  const isLowInventory = inventoryRemaining !== null && inventoryRemaining !== undefined && inventoryRemaining < 20;

  async function handleAddToCart() {
    setAdding(true);
    await new Promise(r => setTimeout(r, 350));
    addItem({
      productId,
      variantId: productId,
      productName,
      variantSku: `SKU-${productId}`,
      variantSize: null,
      variantColor: null,
      imageUrl: imageUrl ?? null,
      price,
      quantity: 1,
      isPreorder,
      estimatedShipDate: null,
    });
    setAdding(false);
    setAdded(true);
    toast.success(`${productName} added to cart!`);
    setTimeout(() => setAdded(false), 2500);
  }

  // ── SCHEDULED: Coming Soon ───────────────────────────────────────────────
  if (status === 'scheduled') {
    return (
      <Button disabled className="w-full h-12 gap-2 bg-white/5 border border-white/10 text-white/50 cursor-not-allowed">
        <Clock className="w-4 h-4" />
        Coming Soon
      </Button>
    );
  }

  // ── SOLD OUT: Join Waitlist ──────────────────────────────────────────────
  if (status === 'sold_out') {
    return (
      <>
        <Button
          onClick={() => setWaitlistOpen(true)}
          className="w-full h-12 gap-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400"
        >
          <BellRing className="w-4 h-4" />
          Join Waitlist
        </Button>
        <WaitlistModal
          isOpen={waitlistOpen}
          onClose={() => setWaitlistOpen(false)}
          dropSlug={dropSlug}
          dropName={productName}
        />
      </>
    );
  }

  // ── ENDED ────────────────────────────────────────────────────────────────
  if (status === 'ended') {
    return (
      <Button disabled className="w-full h-12 gap-2 bg-white/5 border border-white/10 text-white/40 cursor-not-allowed">
        <Ban className="w-4 h-4" />
        Drop Ended
      </Button>
    );
  }

  // ── LIVE: Add to Cart (with low-inventory warning) ───────────────────────
  return (
    <div className="space-y-2">
      {isLowInventory && (
        <div className="flex items-center gap-1.5 text-amber-400 text-xs font-medium">
          <AlertTriangle className="w-3.5 h-3.5" />
          Only {inventoryRemaining} left — grab yours now!
        </div>
      )}
      <Button
        onClick={handleAddToCart}
        disabled={adding || added}
        className="w-full h-12 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {adding ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Adding...</>
        ) : added ? (
          <><Check className="w-4 h-4" /> Added!</>
        ) : (
          <><ShoppingBag className="w-4 h-4" /> Add to Cart — RM {price.toFixed(2)}</>
        )}
      </Button>
    </div>
  );
}
