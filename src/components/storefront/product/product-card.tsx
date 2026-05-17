'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Play, Package2, ShoppingBag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/data/catalog';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  // Use the first media item as the card hero (video or image)
  const firstMedia = product.media?.[0] ?? null;
  // Fallback still-image: second media item if first is video, or first if it's an image
  const fallbackImage = product.media?.find(m => m.type === 'image') ?? null;

  return (
    <div className={cn('group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300', className)}>
      {/* Image / Visual Area */}
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-muted/30">
        {/* Full-area link (sits above video, pointer-events handled via z-index) */}
        <Link href={`/products/${product.slug}`} className="absolute inset-0 z-10" aria-label={product.name} />

        {firstMedia?.type === 'video' ? (
          /* ── Autoplay video card ── */
          <>
            <video
              src={firstMedia.src}
              poster={firstMedia.poster ?? fallbackImage?.src}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Bottom gradient so badges stay readable */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
            {/* Small "Video" pill */}
            <div className="absolute top-3 right-3 z-20 pointer-events-none flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium">
              <Play className="w-2.5 h-2.5 fill-white" /> Video
            </div>
          </>
        ) : firstMedia?.type === 'image' ? (
          /* ── Still image card ── */
          <>
            <Image
              src={firstMedia.src}
              alt={firstMedia.alt ?? product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
          </>
        ) : (
          /* ── Colour-block placeholder (no media) ── */
          <>
            <div
              className="absolute inset-0 transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundColor: product.bgColor + '18' }}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {product.number ? (
                <span className="font-display select-none" style={{ fontSize: '7rem', lineHeight: 1, color: product.bgColor + '25' }}>
                  {product.number}
                </span>
              ) : (
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: product.bgColor + '25' }}>
                  <Package2 className="w-7 h-7" style={{ color: product.bgColor }} />
                </div>
              )}
            </div>
          </>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20 pointer-events-none">
          {product.isPreorder && <Badge className="badge-preorder text-[10px]">Pre-Order</Badge>}
          {product.isLimited && <Badge className="bg-amber-400 text-black font-bold text-[10px] uppercase tracking-wider">Limited</Badge>}
          {discount && <Badge variant="destructive" className="text-[10px]">-{discount}%</Badge>}
        </div>

        {/* Hover CTA */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20">
          <Button size="sm" className="w-full gap-1.5 shadow-lg" asChild>
            <Link href={`/products/${product.slug}`}>
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.isPreorder ? 'Pre-Order' : 'Add to Cart'}
            </Link>
          </Button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        {/* Colors */}
        <div className="flex items-center gap-1.5 mb-1.5">
          {product.colors.slice(0, 4).map((c, i) => (
            <div key={i} className="w-3 h-3 rounded-full border border-border" style={{ backgroundColor: c.hex }} title={c.name} />
          ))}
          <span className="text-[10px] text-muted-foreground font-medium">{product.colorLabel}</span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 mb-0.5">
            {product.name}
          </h3>
        </Link>
        <p className="text-[11px] text-muted-foreground mb-2">{product.team}</p>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-[11px] font-medium text-foreground">{product.rating}</span>
            <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-sm text-foreground">RM{product.price.toFixed(2)}</span>
            {product.compareAtPrice && (
              <span className="text-xs text-muted-foreground line-through">RM{product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>
          {product.estimatedShip && (
            <span className="text-[10px] text-muted-foreground">Ships {product.estimatedShip}</span>
          )}
        </div>

        {/* Sizes */}
        <div className="flex gap-1 mt-2 flex-wrap">
          {product.sizes.slice(0, 4).map(s => (
            <span key={s} className="px-1.5 py-0.5 rounded border border-border text-[10px] font-medium text-muted-foreground">{s}</span>
          ))}
          {product.sizes.length > 4 && (
            <span className="px-1.5 py-0.5 rounded border border-border text-[10px] font-medium text-muted-foreground">+{product.sizes.length - 4}</span>
          )}
        </div>
      </div>
    </div>
  );
}
