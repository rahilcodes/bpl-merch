import Link from 'next/link';
import { ArrowRight, Flame, Zap } from 'lucide-react';

export function AnnouncementBanner() {
  return (
    <section
      className="relative overflow-hidden py-0"
      style={{ background: '#0a0e18', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* Animated diagonal stripes */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(-60deg, transparent, transparent 30px, rgba(220,38,38,0.025) 30px, rgba(220,38,38,0.025) 32px)',
        }}
      />

      <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4">

          {/* Left — Fire + Alert */}
          <div className="flex items-center gap-4">
            {/* Pulsing fire icon */}
            <div
              className="shrink-0 w-9 h-9 flex items-center justify-center animate-pulse"
              style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)' }}
            >
              <Flame className="w-4 h-4 text-red-500" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                {/* Live badge */}
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-500 px-2 py-0.5"
                  style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)' }}
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  Live Drop
                </span>
                <p className="text-white font-bold text-sm">
                  2025 Championship Collection — Pre-orders are open!
                </p>
              </div>
              <p className="text-white/40 text-xs mt-0.5 flex items-center gap-2">
                <Zap className="w-3 h-3 text-amber-400 inline-block" />
                Limited to 500 units · Ships by June 30, 2025
              </p>
            </div>
          </div>

          {/* Right — Counter + CTA */}
          <div className="flex items-center gap-4 shrink-0">
            {/* Progress pill */}
            <div className="hidden sm:block">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white/40 text-[10px] uppercase tracking-wider">Claimed</span>
                <span className="text-white font-black text-xs">287 / 500</span>
              </div>
              <div className="w-32 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div
                  className="h-full rounded-full bg-red-500 transition-all"
                  style={{ width: '57.4%', boxShadow: '0 0 8px rgba(220,38,38,0.6)' }}
                />
              </div>
            </div>

            <Link
              href="/collections/championship-2025"
              className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white hover:text-red-400 transition-all duration-200 group"
              style={{
                background: 'rgba(220,38,38,0.85)',
                padding: '8px 18px',
              }}
            >
              Shop Drop
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
