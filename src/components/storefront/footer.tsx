import Link from 'next/link';
import { Share2, MessageCircle, Play, Users2, ArrowRight, Shield, Truck, RotateCcw, Mail } from 'lucide-react';

interface FooterProps {
  teams?: any[];
  categories?: any[];
}

const SHOP_LINKS = [
  { href: '/shop',                  label: 'All Products' },
  { href: '/shop?filter=preorder',  label: 'Pre-Orders' },
  { href: '/shop?filter=new',       label: 'New Arrivals' },
  { href: '/shop?filter=limited',   label: 'Limited Editions' },
  { href: '/collections',           label: 'Collections' },
  { href: '/drops',                 label: 'Limited Drops' },
];

const SUPPORT_LINKS = [
  { href: '/faq',        label: 'FAQ' },
  { href: '/shipping',   label: 'Shipping Info' },
  { href: '/returns',    label: 'Returns & Exchanges' },
  { href: '/size-guide', label: 'Size Guide' },
  { href: '/contact',    label: 'Contact Us' },
];

const TRUST_BADGES = [
  { icon: Truck,      label: 'Free Shipping', sub: 'Orders over RM75' },
  { icon: RotateCcw,  label: 'Easy Returns',  sub: '30-day policy' },
  { icon: Shield,     label: 'Secure Payment', sub: '256-bit SSL' },
  { icon: Mail,       label: 'Fan Support',   sub: '24/7 via email' },
];

export function Footer({ teams = [] }: FooterProps) {
  return (
    <footer className="relative overflow-hidden" style={{ background: '#080c14' }}>

      {/* ── GIANT WATERMARK TEXT ── */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <span
          className="font-display font-black text-white/[0.025] whitespace-nowrap leading-none"
          style={{ fontSize: 'clamp(12rem, 30vw, 24rem)', letterSpacing: '-0.05em' }}
        >
          BPL SHOP
        </span>
      </div>

      {/* ── TOP RED ACCENT LINE ── */}
      <div className="relative z-10 h-[3px] w-full" style={{ background: 'linear-gradient(to right, transparent 0%, #dc2626 20%, #dc2626 80%, transparent 100%)' }} />

      {/* ── TRUST BADGES ROW ── */}
      <div className="relative z-10 border-b border-white/5" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-white/10">
            {TRUST_BADGES.map((badge) => (
              <div key={badge.label} className="flex items-center gap-3 lg:px-8 first:lg:pl-0 last:lg:pr-0">
                <div
                  className="w-9 h-9 shrink-0 flex items-center justify-center rounded"
                  style={{ background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.2)' }}
                >
                  <badge.icon className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <p className="text-white text-[13px] font-bold leading-tight">{badge.label}</p>
                  <p className="text-white/40 text-[11px] mt-0.5">{badge.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── NEWSLETTER STRIP ── */}
      <div
        className="relative z-10 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 50%, #7f1d1d 100%)' }}
      >
        {/* Diagonal stripe pattern */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.5) 10px, rgba(255,255,255,0.5) 12px)',
          }}
        />
        {/* Corner accent */}
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full opacity-10" style={{ background: 'rgba(255,255,255,0.3)' }} />
        <div className="absolute -left-8 -bottom-8 w-32 h-32 rounded-full opacity-10" style={{ background: 'rgba(0,0,0,0.4)' }} />

        <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="inline-block w-6 h-[3px] bg-white/60 rounded-full" />
                <span className="text-white/70 text-[11px] font-black uppercase tracking-[0.25em]">Exclusive Access</span>
              </div>
              <h3 className="font-display font-black text-white uppercase leading-tight" style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)' }}>
                Get First Dibs on Drops
              </h3>
              <p className="text-white/65 text-sm mt-1.5 max-w-sm">
                Join 12,000+ fans. Be first for new collections, pre-orders &amp; limited releases.
              </p>
            </div>
            <form className="flex gap-0 w-full md:w-auto max-w-md" action="#" method="POST">
              <input
                type="email"
                name="email"
                placeholder="Your email address"
                required
                className="flex-1 min-w-0 md:w-72 px-5 py-3.5 bg-black/30 border border-white/20 text-white placeholder:text-white/40 text-sm focus:outline-none focus:border-white/50 transition-colors"
                style={{ borderRadius: 0 }}
              />
              <button
                type="submit"
                className="shrink-0 flex items-center gap-2 px-6 py-3.5 bg-white text-red-600 font-black text-xs uppercase tracking-widest hover:bg-white/90 transition-colors"
                style={{ borderRadius: 0 }}
              >
                Subscribe <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── MAIN FOOTER BODY ── */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 pt-14 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-10 lg:gap-8">

          {/* BRAND COLUMN */}
          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            <Link href="/" className="inline-block mb-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/bpl-shop-logo-white-text.png"
                alt="BPL Shop"
                style={{ height: '52px', width: 'auto', objectFit: 'contain', display: 'block' }}
              />
            </Link>
            <p className="text-white/45 text-sm leading-relaxed mb-6 max-w-xs">
              Official merchandise home of the Baseball Premier League. Premium gear crafted for true fans of the game.
            </p>

            {/* Stats mini row */}
            <div className="flex items-center gap-6 mb-7 pb-7 border-b border-white/8">
              {[['12K+', 'Fans'], ['6', 'Teams'], ['50+', 'Products']].map(([v, l]) => (
                <div key={l}>
                  <p className="font-display font-black text-white text-xl leading-none">{v}</p>
                  <p className="text-white/35 text-[10px] uppercase tracking-wider mt-0.5">{l}</p>
                </div>
              ))}
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-2">
              {[
                { icon: MessageCircle, label: 'Twitter', href: 'https://twitter.com' },
                { icon: Play, label: 'YouTube', href: 'https://youtube.com' },
                { icon: Share2, label: 'Instagram', href: 'https://instagram.com' },
                { icon: Users2, label: 'Facebook', href: 'https://facebook.com' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="group w-9 h-9 flex items-center justify-center transition-all duration-200 border border-white/10 hover:border-red-500/60 hover:bg-red-500/10"
                  style={{ borderRadius: 0 }}
                >
                  <s.icon className="w-4 h-4 text-white/40 group-hover:text-red-500 transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* GAP */}
          <div className="hidden lg:block lg:col-span-1" />

          {/* SHOP LINKS */}
          <div className="col-span-1 lg:col-span-2">
            <h4 className="font-black text-white text-[11px] uppercase tracking-[0.2em] mb-5 flex items-center gap-2">
              <span className="inline-block w-4 h-[2px] bg-red-500 rounded-full" />
              Shop
            </h4>
            <ul className="space-y-3">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/45 hover:text-white text-sm transition-colors duration-150 hover:translate-x-0.5 inline-flex items-center gap-1.5 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 text-red-500 transition-opacity text-xs">›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* TEAMS LINKS */}
          <div className="col-span-1 lg:col-span-2">
            <h4 className="font-black text-white text-[11px] uppercase tracking-[0.2em] mb-5 flex items-center gap-2">
              <span className="inline-block w-4 h-[2px] bg-red-500 rounded-full" />
              Teams
            </h4>
            <ul className="space-y-3">
              {teams.map((team) => (
                <li key={team.slug}>
                  <Link
                    href={`/teams/${team.slug}`}
                    className="text-white/45 hover:text-white text-sm transition-colors duration-150 inline-flex items-center gap-2 group"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0 group-hover:scale-125 transition-transform"
                      style={{ backgroundColor: team.primaryColor || '#666' }}
                    />
                    {team.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/teams"
                  className="inline-flex items-center gap-1.5 text-red-500 hover:text-red-400 text-sm font-bold uppercase tracking-wide mt-1 transition-colors"
                >
                  All Teams <ArrowRight className="w-3 h-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* SUPPORT LINKS */}
          <div className="col-span-1 lg:col-span-2">
            <h4 className="font-black text-white text-[11px] uppercase tracking-[0.2em] mb-5 flex items-center gap-2">
              <span className="inline-block w-4 h-[2px] bg-red-500 rounded-full" />
              Support
            </h4>
            <ul className="space-y-3">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/45 hover:text-white text-sm transition-colors duration-150 hover:translate-x-0.5 inline-flex items-center gap-1.5 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 text-red-500 transition-opacity text-xs">›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── BOTTOM RULE ── */}
        <div className="mt-12 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white/30 text-xs">
              © {new Date().getFullYear()} BPL Shop — Baseball Premier League. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-5 text-[11px] text-white/30">
            {[
              { href: '/privacy', label: 'Privacy' },
              { href: '/terms',   label: 'Terms' },
              { href: '/sitemap.xml', label: 'Sitemap' },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white/60 transition-colors">
                {l.label}
              </Link>
            ))}
            <span className="flex items-center gap-1.5 text-white/25">
              <Shield className="w-3 h-3" /> Secure Checkout
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
