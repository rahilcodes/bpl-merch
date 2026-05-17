import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Flame, Clock, Zap, CheckCircle2, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAllDrops } from '@/lib/db/queries';
import { DropCountdown } from '@/components/storefront/drops/drop-countdown';

export const metadata: Metadata = {
  title: 'Exclusive Drops — BPL Shop',
  description: 'Limited-time, exclusive product drops from BPL. Live countdowns, early member access, and instant sell-outs.',
};

const STATUS_CONFIG = {
  scheduled: { label: 'Upcoming', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', dot: 'bg-blue-400' },
  live:       { label: 'Live Now', color: 'bg-green-500/10 text-green-400 border-green-500/20', dot: 'bg-green-400 animate-pulse' },
  sold_out:   { label: 'Sold Out', color: 'bg-red-500/10 text-red-400 border-red-500/20', dot: 'bg-red-400' },
  ended:      { label: 'Ended',    color: 'bg-muted text-muted-foreground border-border', dot: 'bg-muted-foreground' },
} as const;

export default async function DropsPage() {
  const allDrops = await getAllDrops();

  const liveDrops      = allDrops.filter(d => d.computedStatus === 'live');
  const upcomingDrops  = allDrops.filter(d => d.computedStatus === 'scheduled');
  const pastDrops      = allDrops.filter(d => d.computedStatus === 'ended' || d.computedStatus === 'sold_out');

  return (
    <div className="bg-background min-h-screen">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div
        className="relative border-b border-white/5 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, oklch(0.12 0.06 25) 0%, oklch(0.09 0.02 250) 60%, oklch(0.14 0.08 25) 100%)' }}
      >
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        {/* Glow */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-widest mb-6">
            <Flame className="w-3.5 h-3.5" /> Drop Commerce
          </div>
          <h1 className="font-display text-5xl sm:text-7xl text-white mb-4">
            Exclusive <span className="text-gradient-brand">Drops</span>
          </h1>
          <p className="text-white/50 text-base sm:text-lg max-w-xl mx-auto mb-10">
            Limited-time releases, early member access, and instant sell-outs.<br/>
            When the timer hits zero — they're gone.
          </p>

          {/* Stats bar */}
          <div className="inline-grid grid-cols-3 divide-x divide-white/10 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md overflow-hidden">
            {[
              { icon: Zap,          label: 'Live Drops',   value: liveDrops.length.toString() },
              { icon: Clock,        label: 'Upcoming',     value: upcomingDrops.length.toString() },
              { icon: CheckCircle2, label: 'Completed',    value: pastDrops.length.toString() },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="px-8 py-4 text-center">
                <Icon className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-20">

        {/* ── Live Drops ─────────────────────────────────────────────────── */}
        {liveDrops.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
              <h2 className="font-display text-4xl text-foreground">Live Now</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveDrops.map(drop => (
                <DropCard key={drop.id} drop={drop} />
              ))}
            </div>
          </section>
        )}

        {/* ── No live drops placeholder ───────────────────────────────────── */}
        {liveDrops.length === 0 && upcomingDrops.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border bg-muted/10 p-14 text-center">
            <Flame className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-3xl mb-2">No Active Drops</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
              Check back soon. New drops are always cooking.
            </p>
            <Button asChild variant="outline">
              <Link href="/shop">Browse the Shop <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
          </div>
        )}

        {/* ── Upcoming ────────────────────────────────────────────────────── */}
        {upcomingDrops.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-1">Coming Soon</p>
                <h2 className="font-display text-4xl text-foreground">Upcoming Drops</h2>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingDrops.map(drop => (
                <DropCard key={drop.id} drop={drop} />
              ))}
            </div>
          </section>
        )}

        {/* ── Past Drops ─────────────────────────────────────────────────── */}
        {pastDrops.length > 0 && (
          <section>
            <h2 className="font-display text-3xl text-foreground/50 mb-8">Past Drops</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {pastDrops.map(drop => (
                <DropCard key={drop.id} drop={drop} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// ── Drop Card ─────────────────────────────────────────────────────────────────

type Drop = Awaited<ReturnType<typeof getAllDrops>>[number];

function DropCard({ drop, compact = false }: { drop: Drop; compact?: boolean }) {
  const cfg = STATUS_CONFIG[drop.computedStatus];
  const isEnded = drop.computedStatus === 'ended' || drop.computedStatus === 'sold_out';

  return (
    <Link
      href={`/drops/${drop.slug}`}
      className={`group relative rounded-3xl overflow-hidden border border-white/5 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-white/10 flex flex-col ${compact ? 'min-h-[160px]' : 'min-h-[300px]'}`}
    >
      {/* Cover image or gradient */}
      <div className="absolute inset-0">
        {drop.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={drop.coverImageUrl} alt={drop.name} className="w-full h-full object-cover opacity-40 group-hover:opacity-50 transition-opacity duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-red/20 via-background to-secondary/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      </div>

      {/* Member-only badge */}
      {drop.isMemberEarlyAccess && (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
          <Lock className="w-2.5 h-2.5" /> Members Only
        </div>
      )}

      {/* Status badge */}
      <div className="absolute top-4 right-4 z-10">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${cfg.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>

      {/* Content */}
      <div className="relative z-10 mt-auto p-5">
        <h3 className={`font-display text-white mb-2 ${compact ? 'text-xl' : 'text-2xl'}`}>{drop.name}</h3>

        {!compact && drop.computedStatus === 'scheduled' && (
          <DropCountdown
            targetTime={drop.startTime.toISOString()}
            label="Opens In"
            className="mt-3 mb-2 items-start"
          />
        )}

        {!compact && drop.computedStatus === 'live' && drop.endTime && (
          <DropCountdown
            targetTime={drop.endTime.toISOString()}
            label="Closes In"
            className="mt-3 mb-2 items-start"
          />
        )}

        {!compact && drop.maxInventory !== null && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-white/50 mb-1">
              <span>Inventory</span>
              <span>{drop.maxInventory - drop.reservedInventory} / {drop.maxInventory} remaining</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${isEnded ? 'bg-red-500' : 'bg-primary'}`}
                style={{ width: `${Math.min((drop.reservedInventory / drop.maxInventory) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-white/40 group-hover:text-white/60 transition-colors">
            View Drop
          </span>
          <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </Link>
  );
}
