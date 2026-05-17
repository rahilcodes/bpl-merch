'use client';

import { useState } from 'react';
import { ShoppingBag, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/hooks/use-cart';
import { toast } from 'sonner';

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  price: number;
  isPreorder: boolean;
  estimatedShipDate?: string;
  bgColor?: string;
  variantId?: string;
  variantSku?: string;
  variantSize?: string;
  variantColor?: string;
  imageUrl?: string;
}

export function AddToCartButton({
  productId,
  productName,
  price,
  isPreorder,
  estimatedShipDate,
  bgColor,
  variantId,
  variantSku,
  variantSize,
  variantColor,
  imageUrl,
}: AddToCartButtonProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  async function handleAddToCart() {
    setIsAdding(true);
    await new Promise((r) => setTimeout(r, 400)); // Simulated feedback delay

    addItem({
      productId,
      variantId: variantId ?? productId,
      productName,
      variantSku: variantSku ?? `SKU-${productId}`,
      variantSize: variantSize ?? null,
      variantColor: variantColor ?? null,
      imageUrl: imageUrl ?? null,
      price,
      quantity: 1,
      isPreorder,
      estimatedShipDate: estimatedShipDate ?? null,
    });

    setIsAdding(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);

    toast.success(isPreorder ? 'Pre-order added to cart!' : 'Added to cart!', {
      description: isPreorder
        ? `Estimated ship: ${estimatedShipDate ?? 'TBD'}`
        : productName,
    });
  }

  return (
    <Button
      size="lg"
      className="flex-1 h-13 text-base gap-2 transition-all duration-300"
      onClick={handleAddToCart}
      disabled={isAdding || justAdded}
    >
      {isAdding ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : justAdded ? (
        <Check className="w-5 h-5" />
      ) : (
        <ShoppingBag className="w-5 h-5" />
      )}
      {isAdding ? 'Adding...' : justAdded ? 'Added!' : isPreorder ? 'Pre-Order Now' : 'Add to Cart'}
    </Button>
  );
}
