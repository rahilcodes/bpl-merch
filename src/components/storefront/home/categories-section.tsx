import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '@/lib/data/catalog';
import { CategoryIcon } from '@/components/storefront/category-icon';

const BG_COLORS = [
  '#1a0a0a', '#0a141a', '#0a0e1a', '#1a140a', '#0a1a0a', '#14081a',
];
const ACCENT_COLORS = [
  '#dc2626', '#0ea5e9', '#6366f1', '#f59e0b', '#22c55e', '#a855f7',
];

export function CategoriesSection() {
  return (
    <section
      className="relative py-20 overflow-hidden"
      style={{ background: '#070b12' }}
    >
      {/* Giant watermark */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="font-display font-black text-white/[0.02] uppercase whitespace-nowrap leading-none"
          style={{ fontSize: 'clamp(8rem, 18vw, 16rem)', letterSpacing: '-0.05em' }}
        >
          GEAR UP
        </span>
      </div>

      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, #dc2626 30%, #dc2626 70%, transparent)' }} />

      <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Section header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="inline-block w-8 h-[2px] bg-red-500" />
              <span className="text-red-500 text-[11px] font-black uppercase tracking-[0.25em]">Browse The Range</span>
            </div>
            <h2
              className="font-display font-black text-white uppercase leading-none"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', letterSpacing: '-0.02em' }}
            >
              Shop By<br />
              <span style={{ WebkitTextStroke: '2px rgba(255,255,255,0.2)', color: 'transparent' }}>Category</span>
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden sm:inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/50 hover:text-white transition-colors group"
          >
            All Products <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Category cards — sporty tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((cat, i) => {
            const accent = ACCENT_COLORS[i % ACCENT_COLORS.length];
            const bg = BG_COLORS[i % BG_COLORS.length];
            return (
              <Link
                key={cat.slug}
                href={`/shop/${cat.slug}`}
                className="group relative flex flex-col items-center justify-end p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02]"
                style={{
                  background: bg,
                  border: '1px solid rgba(255,255,255,0.06)',
                  minHeight: '200px',
                }}
              >
                {/* Background Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/categories/${cat.slug}.png`}
                  alt={cat.label}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-60 group-hover:opacity-100 mix-blend-screen"
                  style={{ filter: `drop-shadow(0 10px 10px ${accent}40)` }}
                />

                {/* Gradient Overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

                {/* Hover colour glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `${accent}12` }}
                />
                
                {/* Bottom accent bar */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                  style={{ background: accent }}
                />
                
                {/* Corner number */}
                <span
                  className="absolute top-2 right-2.5 z-10 font-display font-black text-white/[0.2] leading-none select-none pointer-events-none"
                  style={{ fontSize: '1.8rem', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>

                {/* Label */}
                <div className="relative z-10 text-center mt-auto">
                  <p className="text-white text-base font-black uppercase tracking-wide leading-tight group-hover:text-white transition-colors drop-shadow-md">
                    {cat.label}
                  </p>
                  <p className="text-white/60 text-[10px] mt-1 uppercase tracking-wider drop-shadow">{cat.count} items</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick filter row */}
        <div className="flex flex-wrap justify-center gap-2 mt-8">
          {[
            { href: '/drops',                label: 'LIMITED DROPS' },
            { href: '/collections',          label: 'COLLECTIONS' },
            { href: '/shop?filter=preorder', label: 'PRE-ORDERS' },
            { href: '/shop?filter=new',      label: 'NEW ARRIVALS' },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white transition-all duration-150 px-4 py-2"
              style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
