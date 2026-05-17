import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getStorefrontProducts } from '@/lib/db/queries';
import type { Product } from '@/lib/data/catalog';

// Pull the two real products first, then fill with catalog featured items
const FEATURED_SLUGS = [
  'blue-jersey',
  'green-jersey',
  'chicago-bears-home-jersey',
];

function DropCard({ product }: { product: Product }) {
  const firstMedia = product.media?.[0] ?? null;
  const firstImage = product.media?.find(m => m.type === 'image');

  return (
    <div className="group relative rounded-3xl overflow-hidden bg-muted product-card-hover cursor-pointer">
      {/* Background gradient or video/image */}
      <div className="absolute inset-0">
        {firstMedia?.type === 'video' ? (
          <video
            src={firstMedia.src}
            poster={firstMedia.poster ?? firstImage?.src}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : firstMedia?.type === 'image' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={firstMedia.src}
            alt={firstMedia.alt ?? product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          /* Colour-block fallback */
          <div
            className="w-full h-full"
            style={{
              background: `linear-gradient(135deg, ${product.bgColor}cc, ${product.bgColor}44)`,
            }}
          >
            {product.number && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span
                  className="font-display text-[120px] leading-none select-none"
                  style={{ color: 'rgba(255,255,255,0.1)' }}
                >
                  {product.number}
                </span>
              </div>
            )}
          </div>
        )}
        {/* Dark overlay so text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 p-6 flex flex-col min-h-[420px]">
        {/* Top row */}
        <div className="flex items-start justify-between mb-auto">
          <div className="flex flex-col gap-1.5">
            {product.isPreorder && (
              <Badge className="badge-preorder w-fit">Pre-Order</Badge>
            )}
            {product.isLimited && (
              <Badge className="bg-amber-400 text-black font-bold text-[10px] uppercase tracking-wider w-fit">
                Limited
              </Badge>
            )}
          </div>
          <span className="text-xs text-white/70 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Ships {product.estimatedShip}
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom: Price & CTA */}
        <div className="flex items-end justify-between gap-4 mt-6">
          <div>
            <h3 className="font-bold text-white text-base leading-snug mb-0.5 line-clamp-2">
              {product.name}
            </h3>
            <p className="text-xs text-white/50 mb-2">{product.team}</p>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-2xl text-white">
                RM{product.price.toFixed(2)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-white/40 line-through">
                  RM{product.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
          <Button
            size="sm"
            className="bg-white/15 hover:bg-white/25 text-white border border-white/20 backdrop-blur-sm shrink-0"
            asChild
          >
            <Link href={`/products/${product.slug}`}>
              <span>{product.isPreorder ? 'Pre-Order' : 'Shop'}</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export async function FeaturedDrops() {
  const allProducts = await getStorefrontProducts();
  const featuredDrops = FEATURED_SLUGS
    .map(slug => allProducts.find((p: any) => p.slug === slug))
    .filter(Boolean) as any[];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
              Active Pre-Orders
            </p>
            <h2 className="font-display text-4xl lg:text-5xl text-foreground">
              Featured Drops
            </h2>
          </div>
          <Button variant="ghost" className="gap-2 hidden sm:flex" asChild>
            <Link href="/shop?filter=preorder">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDrops.map((product: any) => (
            <DropCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-8 sm:hidden">
          <Button variant="outline" className="gap-2" asChild>
            <Link href="/shop?filter=preorder">
              View All Pre-Orders
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
