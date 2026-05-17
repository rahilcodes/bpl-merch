import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, ChevronRight, ArrowRight, Flame, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/storefront/product/product-card';
import { COLLECTIONS } from '@/lib/data/catalog';
import { getStorefrontProducts } from '@/lib/db/queries';

export const metadata: Metadata = {
  title: 'Collections & Limited Drops — BPL Shop',
  description: 'Exclusive limited edition drops, tournament collections and seasonal releases from the BPL.',
};

export default async function CollectionsPage() {
  const allProducts = await getStorefrontProducts();

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-2">
            <Flame className="w-5 h-5 text-primary" />
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">Limited Drops</p>
          </div>
          <h1 className="font-display text-5xl text-foreground">Collections</h1>
          <p className="text-muted-foreground mt-2 text-sm max-w-lg">
            Special editions, tournament drops, and seasonal releases. Once they&apos;re gone, they&apos;re gone.
          </p>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {COLLECTIONS.map((col, i) => {
          // Since our DB doesn't perfectly map to the static IDs yet, we do a loose fallback using slug matching
          const products = allProducts.filter(p => col.productIds.includes(p.id) || p.slug.includes(col.slug.split('-')[0]));

          return (
            <div key={col.slug} id={col.slug}>
              {/* Collection Hero Card */}
              <div className={`relative rounded-3xl overflow-hidden mb-8 bg-gradient-to-br ${col.bgGradient}`}>
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-[0.04]" style={{
                  backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }} />

                <div className="relative z-10 p-8 lg:p-12">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <Badge
                          className="font-bold uppercase tracking-wider text-[10px]"
                          style={{ backgroundColor: col.accentColor + '30', color: col.accentColor, borderColor: col.accentColor + '40', borderWidth: 1 }}
                        >
                          {col.badge}
                        </Badge>
                        {!col.isActive && (
                          <Badge variant="outline" className="text-white/60 border-white/20 text-[10px]">Coming Soon</Badge>
                        )}
                      </div>
                      <h2 className="font-display text-4xl lg:text-5xl text-white mb-3">{col.name}</h2>
                      <p className="text-white/60 text-sm max-w-md leading-relaxed">{col.description}</p>

                      {col.isActive && col.closeDate && (
                        <p className="text-[11px] text-white/50 mt-4 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Closes: {col.closeDate}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <Button
                        className="text-black font-semibold"
                        style={{ backgroundColor: col.accentColor }}
                        asChild
                      >
                        <Link href={`/collections/${col.slug}`}>
                          {col.isActive ? 'Shop Collection' : 'View Details'}
                          <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Products from this collection */}
              {products.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:gap-6">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
