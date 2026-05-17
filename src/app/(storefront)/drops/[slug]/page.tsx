import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Lock, Flame, AlertTriangle, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getDropBySlug } from '@/lib/db/queries';
import { DropCountdown } from '@/components/storefront/drops/drop-countdown';
import { DropAddToCartButton } from '@/components/storefront/drops/drop-add-to-cart';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const drop = await getDropBySlug(params.slug);
  if (!drop) return { title: 'Drop Not Found | BPL Shop' };
  return {
    title: `${drop.name} — BPL Drop`,
    description: drop.description ?? `Exclusive drop: ${drop.name}. Limited inventory, time-limited release.`,
  };
}

const STATUS_CONFIG = {
  scheduled: { label: 'Upcoming',  banner: 'bg-blue-500/10 border-blue-500/20 text-blue-400' },
  live:       { label: 'Live Now',  banner: 'bg-green-500/10 border-green-500/20 text-green-400' },
  sold_out:   { label: 'Sold Out',  banner: 'bg-red-500/10 border-red-500/20 text-red-400' },
  ended:      { label: 'Ended',     banner: 'bg-muted border-border text-muted-foreground' },
} as const;

export default async function DropPage({ params }: Props) {
  const drop = await getDropBySlug(params.slug);
  if (!drop) notFound();

  const status = drop.computedStatus;
  const cfg = STATUS_CONFIG[status];
  const inventoryPercent = drop.maxInventory
    ? Math.min((drop.reservedInventory / drop.maxInventory) * 100, 100)
    : null;
  const inventoryRemaining = drop.inventoryRemaining;
  const isLowInventory = inventoryRemaining !== null && inventoryRemaining < 20;

  return (
    <div className="bg-background min-h-screen">
      {/* ── Hero Banner ─────────────────────────────────────────────────── */}
      <div
        className="relative border-b border-white/5 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, oklch(0.12 0.06 25) 0%, oklch(0.09 0.02 250) 60%, oklch(0.14 0.08 25) 100%)' }}
      >
        {/* Cover image */}
        {drop.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={drop.coverImageUrl}
            alt={drop.name}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/80 pointer-events-none" />

        <div className="relative z-10 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-14">
          <Link
            href="/drops"
            className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white mb-8 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> All Drops
          </Link>

          <div className="max-w-3xl">
            {/* Status badge */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${cfg.banner}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${status === 'live' ? 'bg-green-400 animate-pulse' : 'bg-current opacity-70'}`} />
                {cfg.label}
              </span>
              {drop.isMemberEarlyAccess && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <Lock className="w-3 h-3" /> Member Early Access
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-6xl text-white mb-4">{drop.name}</h1>
            {drop.description && (
              <p className="text-white/60 text-base sm:text-lg max-w-2xl mb-8">{drop.description}</p>
            )}

            {/* Countdown */}
            {status === 'scheduled' && (
              <DropCountdown
                targetTime={drop.startTime.toISOString()}
                label="Drop opens in"
                className="items-start mb-6"
              />
            )}
            {status === 'live' && drop.endTime && (
              <DropCountdown
                targetTime={drop.endTime.toISOString()}
                label="Closes in"
                className="items-start mb-6"
              />
            )}

            {/* Inventory bar */}
            {inventoryPercent !== null && (
              <div className="mt-4 max-w-xs">
                <div className="flex justify-between text-xs text-white/50 mb-1.5">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Inventory claimed
                  </span>
                  <span>{drop.reservedInventory} / {drop.maxInventory}</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${inventoryPercent >= 100 ? 'bg-red-500' : isLowInventory ? 'bg-amber-400' : 'bg-primary'}`}
                    style={{ width: `${inventoryPercent}%` }}
                  />
                </div>
                {isLowInventory && status === 'live' && (
                  <p className="text-amber-400 text-xs flex items-center gap-1 mt-1.5">
                    <AlertTriangle className="w-3 h-3" />
                    Only {inventoryRemaining} units remaining!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Products Grid ────────────────────────────────────────────────── */}
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        {drop.products.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Flame className="w-10 h-10 mx-auto mb-4 opacity-40" />
            <p>No products assigned to this drop yet.</p>
          </div>
        ) : (
          <>
            <h2 className="font-display text-3xl text-foreground mb-8">
              {drop.products.length} Item{drop.products.length !== 1 ? 's' : ''} in This Drop
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {drop.products.map(p => {
                const primaryImage = p.media.find(m => m.type === 'image');
                const primaryVideo = p.media.find(m => m.type === 'video');

                return (
                  <div key={p.dropProductId} className="group rounded-3xl border border-border bg-card overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    {/* Media */}
                    <div className="relative aspect-square bg-muted/30 overflow-hidden">
                      {primaryVideo ? (
                        <video
                          src={primaryVideo.src}
                          poster={primaryImage?.src}
                          autoPlay loop muted playsInline
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : primaryImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={primaryImage.src}
                          alt={primaryImage.alt ?? p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                      )}

                      {/* Drop price badge */}
                      {p.dropPrice && (
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                          Drop Price
                        </div>
                      )}

                      {/* Low inventory overlay */}
                      {isLowInventory && status === 'live' && p.dropInventory && (
                        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          Almost Gone
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="p-5">
                      {p.teamName && (
                        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{p.teamName}</p>
                      )}
                      <h3 className="font-semibold text-foreground text-lg mb-1 leading-tight">{p.name}</h3>

                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-2xl font-bold text-foreground">
                          RM {p.effectivePrice.toFixed(2)}
                        </span>
                        {p.compareAtPrice && p.compareAtPrice > p.effectivePrice && (
                          <span className="text-sm text-muted-foreground line-through">
                            RM {p.compareAtPrice.toFixed(2)}
                          </span>
                        )}
                      </div>

                      <DropAddToCartButton
                        status={status}
                        dropSlug={params.slug}
                        productId={p.productId}
                        productName={p.name}
                        price={p.effectivePrice}
                        isPreorder={p.isPreorder}
                        imageUrl={primaryImage?.src}
                        inventoryRemaining={inventoryRemaining}
                      />

                      {/* Link to full product */}
                      <Link
                        href={`/products/${p.slug}`}
                        className="mt-3 block text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        View full product details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
