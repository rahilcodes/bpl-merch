'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag, Search, Menu, X, ChevronDown, Zap, UserCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useCartStore } from '@/lib/hooks/use-cart';
import { cn } from '@/lib/utils';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { CategoryIcon } from '@/components/storefront/category-icon';

interface NavbarProps {
  teams: any[];
  categories: any[];
}

export function Navbar({ teams = [], categories = [] }: NavbarProps) {
  const [isScrolled, setIsScrolled]     = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu]     = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn]     = useState(false);
  const itemCount = useCartStore(s => s.itemCount);
  const supabase  = createSupabaseBrowserClient();
  const pathname  = usePathname();

  const NAV_LINKS = [
    { href: '/shop', label: 'All Gear' },
    {
      label: 'Shop',
      href: '/shop',
      megaMenu: true,
      sections: [
        {
          heading: 'By Category',
          links: categories.map(cat => ({ href: `/shop/${cat.slug}`, label: cat.name })),
        },
        {
          heading: 'By Team',
          links: teams.map(t => ({ href: `/teams/${t.slug}`, label: t.name, color: t.primaryColor || '#333' })),
        },
        {
          heading: 'Featured',
          links: [
            { href: '/drops',                         label: 'Limited Drops',        highlight: true },
            { href: '/shop?filter=preorder',           label: 'Pre-Orders',            highlight: true },
            { href: '/collections/championship-2025',  label: 'Championship 2025' },
            { href: '/collections/all-star-weekend',   label: 'All-Star Collection' },
            { href: '/shop?filter=limited',            label: 'Limited Edition' },
          ],
        },
      ],
    },
    {
      label: 'Teams',
      href: '/teams',
      dropdown: teams.slice(0, 4).map(t => ({ href: `/teams/${t.slug}`, label: t.name, color: t.primaryColor || '#333' })),
    },
    { href: '/drops',       label: 'Limited Drops', highlight: true },
    { href: '/collections', label: 'Collections' },
  ];

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsLoggedIn(!!data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsLoggedIn(!!session);
    });
    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* ─── TICKER TAPE ─── */}
      <div className="bg-black/95 text-white text-[10.5px] font-bold py-1.5 overflow-hidden relative z-50 hidden sm:block border-b border-white/5">
        <div className="animate-ticker whitespace-nowrap">
          {Array(5).fill(null).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-10 px-8">
              <span className="flex items-center gap-2 text-white/80"><Zap className="w-3 h-3 text-primary fill-primary" />FREE SHIPPING ON ORDERS OVER RM75</span>
              <span className="text-primary/60 text-xs">◆</span>
              <span className="text-white/80">NEW SEASON DROPS — PRE-ORDER NOW</span>
              <span className="text-primary/60 text-xs">◆</span>
              <span className="flex items-center gap-2 text-white/80"><Zap className="w-3 h-3 text-primary fill-primary" />LIMITED EDITION JERSEYS AVAILABLE</span>
              <span className="text-primary/60 text-xs">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* ─── MAIN NAV ─── */}
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-500',
          isScrolled
            ? 'bg-black/96 backdrop-blur-md shadow-2xl shadow-black/50'
            : 'bg-primary'
        )}
        onMouseLeave={() => setActiveMenu(null)}
      >
        {/* Animated bottom border */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-500"
          style={{ background: isScrolled ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.12)' }}
        />

        <nav className="px-4 sm:px-6 lg:px-10 xl:px-16 max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between h-[68px] lg:h-[76px]">

            {/* ── LOGO ── */}
            <Link href="/" className="flex items-center shrink-0 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/bpl-shop-logo-white-text.png"
                alt="BPL Shop"
                style={{ height: '60px', width: 'auto', objectFit: 'contain', display: 'block' }}
                onError={(e) => {
                  // fallback to main logo if white version doesn't exist
                  (e.currentTarget as HTMLImageElement).src = '/bpl-shop-main-logo.png';
                }}
              />
            </Link>

            {/* ── DESKTOP NAV LINKS ── */}
            <div className="hidden lg:flex items-stretch h-full gap-0">
              {NAV_LINKS.map(link => {
                if (link.megaMenu) {
                  return (
                    <div
                      key={link.label}
                      className="relative flex items-center"
                      onMouseEnter={() => setActiveMenu(link.label)}
                    >
                      <button
                        className={cn(
                          'flex items-center gap-1.5 h-full px-5 text-sm font-bold uppercase tracking-wider transition-colors',
                          'text-white/85 hover:text-white hover:bg-white/10',
                          activeMenu === link.label && 'bg-white/10 text-white'
                        )}
                      >
                        {link.label}
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 transition-transform duration-200',
                            activeMenu === link.label && 'rotate-180'
                          )}
                        />
                      </button>

                      {activeMenu === link.label && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-0 w-[700px] shadow-2xl animate-fade-in overflow-hidden"
                          style={{ background: '#0a0d14', border: '1px solid rgba(255,255,255,0.07)', borderTop: '2px solid #dc2626' }}
                        >
                          {/* Top accent strip with diagonal pattern */}
                          <div className="absolute top-0 left-0 right-0 h-[2px] bg-red-600" />
                          <div
                            className="absolute inset-0 pointer-events-none opacity-[0.03]"
                            style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(255,255,255,0.5) 20px, rgba(255,255,255,0.5) 22px)' }}
                          />

                          <div className="grid grid-cols-3 divide-x" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>

                            {/* COL 1 — CATEGORIES */}
                            <div className="p-5">
                              <p className="text-[9px] font-black text-red-500 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                                <span className="inline-block w-3 h-[1.5px] bg-red-500" />
                                By Category
                              </p>
                              <ul className="space-y-0.5">
                                {link.sections?.[0]?.links.map((item, idx) => (
                                  <li key={item.href}>
                                    <Link
                                      href={item.href}
                                      onClick={() => setActiveMenu(null)}
                                      className="group/item flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-white/60 hover:text-white transition-all duration-150 hover:bg-white/5"
                                    >
                                      {/* Index number */}
                                      <span className="text-[10px] font-black text-white/15 w-5 shrink-0 font-display">{String(idx + 1).padStart(2,'0')}</span>
                                      <span className="uppercase tracking-wide text-xs">{item.label}</span>
                                      <span className="ml-auto opacity-0 group-hover/item:opacity-100 text-red-500 text-xs transition-opacity">›</span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                              <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                <Link
                                  href="/shop"
                                  onClick={() => setActiveMenu(null)}
                                  className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
                                >
                                  All Products ›
                                </Link>
                              </div>
                            </div>

                            {/* COL 2 — TEAMS */}
                            <div className="p-5">
                              <p className="text-[9px] font-black text-red-500 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                                <span className="inline-block w-3 h-[1.5px] bg-red-500" />
                                By Team
                              </p>
                              <ul className="space-y-0.5">
                                {link.sections?.[1]?.links.map((item) => (
                                  <li key={item.href}>
                                    <Link
                                      href={item.href}
                                      onClick={() => setActiveMenu(null)}
                                      className="group/item flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-white/60 hover:text-white transition-all duration-150 hover:bg-white/5"
                                    >
                                      {/* Team color left bar */}
                                      <span
                                        className="w-[3px] h-5 rounded-full shrink-0 transition-all duration-200 group-hover/item:h-6"
                                        style={{ backgroundColor: (item as any).color ?? '#dc2626' }}
                                      />
                                      <span className="uppercase tracking-wide text-xs">{item.label}</span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                              <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                <Link
                                  href="/teams"
                                  onClick={() => setActiveMenu(null)}
                                  className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
                                >
                                  All Teams ›
                                </Link>
                              </div>
                            </div>

                            {/* COL 3 — HOT DROPS */}
                            <div className="p-5" style={{ background: 'rgba(220,38,38,0.04)' }}>
                              <p className="text-[9px] font-black text-red-500 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                                <span className="inline-block w-3 h-[1.5px] bg-red-500" />
                                Hot Right Now
                              </p>
                              <ul className="space-y-1">
                                {link.sections?.[2]?.links.map((item) => {
                                  const hot = (item as any).highlight;
                                  return (
                                    <li key={item.href}>
                                      <Link
                                        href={item.href}
                                        onClick={() => setActiveMenu(null)}
                                        className={cn(
                                          'group/item flex items-center gap-2.5 px-3 py-2.5 text-xs font-black uppercase tracking-wider transition-all duration-150',
                                          hot
                                            ? 'text-white hover:bg-red-500/15'
                                            : 'text-white/50 hover:text-white hover:bg-white/5'
                                        )}
                                      >
                                        {hot && (
                                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                                        )}
                                        {item.label}
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>

                              {/* Mini CTA block */}
                              <div className="mt-5 p-3" style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)' }}>
                                <p className="text-white/80 text-[11px] font-black uppercase tracking-wider mb-1">2025 Championship</p>
                                <p className="text-white/40 text-[10px] mb-3">287/500 claimed — closing soon</p>
                                <div className="w-full h-1 rounded-full overflow-hidden mb-3" style={{ background: 'rgba(255,255,255,0.08)' }}>
                                  <div className="h-full bg-red-500" style={{ width: '57.4%' }} />
                                </div>
                                <Link
                                  href="/collections/championship-2025"
                                  onClick={() => setActiveMenu(null)}
                                  className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
                                >
                                  Grab Yours ›
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                if (link.dropdown) {
                  return (
                    <div
                      key={link.label}
                      className="relative flex items-center"
                      onMouseEnter={() => setActiveMenu(link.label)}
                    >
                      <button
                        className={cn(
                          'flex items-center gap-1.5 h-full px-5 text-sm font-bold uppercase tracking-wider transition-colors',
                          'text-white/85 hover:text-white hover:bg-white/10',
                          activeMenu === link.label && 'bg-white/10 text-white'
                        )}
                      >
                        {link.label}
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 transition-transform duration-200',
                            activeMenu === link.label && 'rotate-180'
                          )}
                        />
                      </button>
                      {activeMenu === link.label && (
                        <div
                          className="absolute top-full left-0 mt-0 w-60 shadow-2xl animate-fade-in overflow-hidden"
                          style={{ background: '#0a0d14', border: '1px solid rgba(255,255,255,0.07)', borderTop: '2px solid #dc2626' }}
                        >
                          {/* Diagonal bg */}
                          <div
                            className="absolute inset-0 pointer-events-none opacity-[0.025]"
                            style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 15px, rgba(255,255,255,0.5) 15px, rgba(255,255,255,0.5) 17px)' }}
                          />
                          <div className="relative py-2">
                            {link.dropdown.map(item => (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setActiveMenu(null)}
                                className="group/t flex items-center gap-3 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white/55 hover:text-white transition-all duration-150 hover:bg-white/5"
                              >
                                {(item as any).color && (
                                  <span
                                    className="w-[3px] h-5 rounded-full shrink-0 transition-all group-hover/t:h-6 duration-200"
                                    style={{ backgroundColor: (item as any).color }}
                                  />
                                )}
                                {item.label}
                                <span className="ml-auto opacity-0 group-hover/t:opacity-100 text-red-500 transition-opacity">›</span>
                              </Link>
                            ))}
                          </div>
                          <div className="relative px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <Link
                              href="/teams"
                              onClick={() => setActiveMenu(null)}
                              className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
                            >
                              View All Teams
                              <span>›</span>
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                const isActive = link.href ? pathname.startsWith(link.href) : false;
                return (
                  <Link
                    key={link.href}
                    href={link.href!}
                    className={cn(
                      'relative flex items-center h-full px-5 text-sm font-bold uppercase tracking-wider transition-colors group',
                      link.highlight
                        ? 'text-white hover:bg-white/10'
                        : isActive
                        ? 'text-white'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    )}
                  >
                    {link.highlight && (
                      <span className="mr-2 inline-block w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                    {link.label}
                    {/* Active/hover underline */}
                    <span
                      className={cn(
                        'absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-white transition-all duration-200 rounded-full',
                        isActive ? 'w-[60%]' : 'w-0 group-hover:w-[40%]'
                      )}
                    />
                  </Link>
                );
              })}
            </div>

            {/* ── RIGHT ACTIONS ── */}
            <div className="flex items-center gap-1">
              {/* Search */}
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10 hover:text-white hidden sm:flex"
                aria-label="Search"
                asChild
              >
                <Link href="/shop"><Search className="w-5 h-5" /></Link>
              </Button>

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                className="relative text-white hover:bg-white/10 hover:text-white"
                aria-label="Cart"
                asChild
              >
                <Link href="/cart">
                  <ShoppingBag className="w-5 h-5" />
                  {itemCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-[10px] bg-white text-primary font-black border-0 rounded-full">
                      {itemCount > 99 ? '99+' : itemCount}
                    </Badge>
                  )}
                </Link>
              </Button>

              {/* Account */}
              {isLoggedIn ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:flex gap-1.5 text-white hover:bg-white/10 hover:text-white font-semibold text-sm uppercase tracking-wide"
                  asChild
                >
                  <Link href="/account">
                    <UserCircle className="w-4 h-4" /> Account
                  </Link>
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="hidden sm:flex ml-2 bg-white text-primary hover:bg-white/90 font-black uppercase tracking-widest text-xs rounded-none px-5 h-9 transition-all"
                  asChild
                >
                  <Link href="/login">Sign In</Link>
                </Button>
              )}

              {/* Mobile Menu */}
              <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                <SheetTrigger render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden text-white hover:bg-white/10 hover:text-white"
                    aria-label="Menu"
                  >
                    {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </Button>
                } />
                <SheetContent side="right" className="w-80 p-0 bg-black border-l border-white/10">
                  <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between p-4 border-b border-white/10 bg-primary">
                      <Link href="/" onClick={() => setIsMobileOpen(false)}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/bpl-shop-logo-white-text.png"
                          alt="BPL Shop"
                          style={{ height: '48px', width: 'auto', objectFit: 'contain', display: 'block' }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/bpl-shop-main-logo.png';
                          }}
                        />
                      </Link>
                    </div>

                    <nav className="flex-1 overflow-y-auto p-4 space-y-6">
                      {/* Apparel */}
                      <div>
                        <p className="px-3 py-1 text-[10px] font-black text-primary uppercase tracking-[0.2em]">Apparel</p>
                        {categories.map(cat => (
                          <li key={cat.slug} className="list-none">
                            <Link href={`/shop/${cat.slug}`} onClick={() => setIsMobileOpen(false)}
                              className="flex items-center gap-2 px-3 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors">
                              {cat.name}
                            </Link>
                          </li>
                        ))}
                      </div>

                      {/* Teams */}
                      <div>
                        <p className="px-3 py-1 text-[10px] font-black text-primary uppercase tracking-[0.2em]">Teams</p>
                        {teams.map(team => (
                          <li key={team.slug} className="list-none">
                            <Link href={`/teams/${team.slug}`} onClick={() => setIsMobileOpen(false)}
                              className="flex items-center gap-2 px-3 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: team.primaryColor || '#666' }} />
                              {team.name}
                            </Link>
                          </li>
                        ))}
                      </div>

                      {/* Special */}
                      <div>
                        <p className="px-3 py-1 text-[10px] font-black text-red-500 uppercase tracking-[0.2em]">Special</p>
                        {[
                          { href: '/drops', label: 'Limited Drops' },
                          { href: '/collections', label: 'Collections' },
                          { href: '/shop?filter=preorder', label: 'Pre-Orders' },
                        ].map(item => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsMobileOpen(false)}
                            className="block px-3 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition-colors"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </nav>

                    <div className="p-4 border-t border-white/10 space-y-2">
                      <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10" asChild>
                        <Link href="/login" onClick={() => setIsMobileOpen(false)}>Sign In</Link>
                      </Button>
                      <Button className="w-full bg-primary text-white hover:bg-primary/90 font-bold" asChild>
                        <Link href="/shop" onClick={() => setIsMobileOpen(false)}>Shop Now</Link>
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>

        {/* Bottom border line on nav */}
        {!isScrolled && (
          <div className="absolute bottom-0 left-0 right-0 h-px bg-white/10" />
        )}
      </header>
    </>
  );
}
