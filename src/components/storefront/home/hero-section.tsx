'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animations after mount
    const t = setTimeout(() => setVisible(true), 100);
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('scroll', onScroll); };
  }, []);

  const scrollDown = () => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
  };

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: 'calc(100vh - 68px)' }}
    >
      {/* ── VIDEO ── */}
      <video
        ref={videoRef}
        src="/hero-section-video.mp4"
        autoPlay muted loop playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: `translateY(${scrollY * 0.25}px) scale(1.05)` }}
      />

      {/* ── CINEMATIC FILM GRAIN ── */}
      <div
        className="absolute inset-0 pointer-events-none z-[1] opacity-[0.08]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '120px',
        }}
      />

      {/* ── GRADIENT OVERLAYS ── */}
      {/* Bottom dark pool for text */}
      <div className="absolute inset-0 z-[2]" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.2) 70%, rgba(0,0,0,0.05) 100%)' }} />
      {/* Left vignette */}
      <div className="absolute inset-0 z-[2]" style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 40%, transparent 70%)' }} />

      {/* ── LIGHT SWEEP ANIMATION ── */}
      <div
        className="absolute top-0 bottom-0 w-[30%] z-[3] pointer-events-none"
        style={{
          background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.04), transparent)',
          animation: 'light-sweep 4s ease-in-out 1.5s both',
        }}
      />

      {/* ── DIAGONAL RED ACCENT SHAPE ── */}
      <div
        className="absolute right-0 top-0 bottom-0 w-[3px] z-[4]"
        style={{ background: 'linear-gradient(to bottom, transparent, var(--color-primary), transparent)' }}
      />

      {/* ── TOP RED BAR ── */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-primary z-[5]" />

      {/* ── MAIN CONTENT ── */}
      <div className="absolute inset-0 z-[6] flex flex-col justify-end">
        <div className="px-6 sm:px-10 lg:px-16 xl:px-20 pb-10 max-w-[1600px] mx-auto w-full">
          <div className="flex items-end justify-between gap-12">

            {/* LEFT: TEXT BLOCK */}
            <div className="flex-1 max-w-3xl">

              {/* Season badge */}
              <div
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'none' : 'translateY(16px)',
                  transition: `opacity 0.6s ${EASE}, transform 0.6s ${EASE}`,
                  transitionDelay: '0.1s',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '18px',
                }}
              >
                <span
                  className="relative flex h-2.5 w-2.5"
                  style={{ animation: 'pulse-glow 2s ease infinite' }}
                >
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                </span>
                <span
                  className="text-primary font-black uppercase tracking-[0.25em]"
                  style={{ fontSize: '11px', letterSpacing: '0.22em' }}
                >
                  2025 Season — Now Open
                </span>
                <span className="inline-block w-8 h-[2px] bg-primary ml-1" style={{ animation: 'border-grow 0.8s 0.4s ease both' }} />
              </div>

              {/* HEADLINE — staggered lines */}
              <div style={{ overflow: 'hidden', marginBottom: '6px' }}>
                <h1
                  className="font-display font-black text-white uppercase leading-[0.87]"
                  style={{
                    fontSize: 'clamp(3.2rem, 7.5vw, 7rem)',
                    textShadow: '0 4px 60px rgba(0,0,0,0.9)',
                    display: 'block',
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'none' : 'translateY(60px) skewY(2deg)',
                    transition: `opacity 0.7s ${EASE} 0.25s, transform 0.7s ${EASE} 0.25s`,
                    filter: visible ? 'none' : 'blur(4px)',
                  }}
                >
                  PLAY HARD.
                </h1>
              </div>
              <div style={{ overflow: 'hidden', marginBottom: '24px' }}>
                <h1
                  className="font-display font-black uppercase leading-[0.87]"
                  style={{
                    fontSize: 'clamp(3.2rem, 7.5vw, 7rem)',
                    color: 'var(--color-primary)',
                    textShadow: '0 0 80px rgba(220,38,38,0.4)',
                    display: 'block',
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'none' : 'translateY(60px) skewY(2deg)',
                    transition: `opacity 0.7s ${EASE} 0.4s, transform 0.7s ${EASE} 0.4s`,
                    filter: visible ? 'none' : 'blur(4px)',
                    WebkitTextStroke: '1px rgba(255,255,255,0.08)',
                  }}
                >
                  DRESS HARDER.
                </h1>
              </div>

              {/* Subtext */}
              <p
                className="text-white/65 leading-relaxed mb-8"
                style={{
                  fontSize: 'clamp(0.9rem, 1.4vw, 1.1rem)',
                  maxWidth: '500px',
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'none' : 'translateY(20px)',
                  transition: `opacity 0.6s ${EASE} 0.6s, transform 0.6s ${EASE} 0.6s`,
                }}
              >
                Official BPL merchandise — premium jerseys, caps &amp; gear for every true fan.
                Pre-order exclusive team drops before they sell out.
              </p>

              {/* CTAs */}
              <div
                className="flex flex-wrap gap-3"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'none' : 'translateY(20px)',
                  transition: `opacity 0.6s ${EASE} 0.75s, transform 0.6s ${EASE} 0.75s`,
                }}
              >
                {/* Primary CTA */}
                <Link
                  href="/shop"
                  className="group inline-flex items-center gap-2.5 font-black uppercase tracking-widest text-white transition-all duration-200 hover:gap-4 relative overflow-hidden"
                  style={{
                    background: 'var(--color-primary)',
                    padding: '14px 32px',
                    fontSize: '13px',
                    letterSpacing: '0.12em',
                  }}
                >
                  {/* Shine overlay */}
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%)',
                      transform: 'translateX(-100%)',
                      transition: 'transform 0.4s ease',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'translateX(100%)')}
                  />
                  <ShoppingBag className="w-4 h-4" />
                  Shop Now
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>

                {/* Secondary ghost CTA */}
                <Link
                  href="/shop?filter=preorder"
                  className="inline-flex items-center gap-2 font-bold uppercase tracking-widest text-white hover:text-primary transition-all duration-200 border-2 border-white/30 hover:border-primary"
                  style={{ padding: '14px 28px', fontSize: '13px', letterSpacing: '0.12em' }}
                >
                  Pre-Order Drops
                </Link>
              </div>
            </div>

            {/* RIGHT: STATS PANEL */}
            <div
              className="hidden lg:flex flex-col gap-0 shrink-0 pb-1"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'none' : 'translateY(30px)',
                transition: `opacity 0.8s ${EASE} 0.9s, transform 0.8s ${EASE} 0.9s`,
              }}
            >
              {[
                { value: '12K+', label: 'Fans Worldwide' },
                { value: '6', label: 'Teams' },
                { value: '50+', label: 'Products' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="pl-8 py-4 relative"
                  style={{ borderLeft: '2px solid rgba(255,255,255,0.12)' }}
                >
                  {/* Red accent on left border for first item */}
                  {i === 0 && (
                    <div
                      className="absolute left-[-2px] top-0 w-[2px] bg-primary"
                      style={{ height: '40%', bottom: 'auto' }}
                    />
                  )}
                  <p
                    className="font-display font-black text-white leading-none"
                    style={{
                      fontSize: 'clamp(2rem, 3.5vw, 3rem)',
                      textShadow: '0 0 30px rgba(255,255,255,0.2)',
                    }}
                  >
                    {stat.value}
                  </p>
                  <p
                    className="text-white/45 uppercase font-semibold mt-1"
                    style={{ fontSize: '10px', letterSpacing: '0.2em' }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── SCROLL INDICATOR ── */}
      <button
        onClick={scrollDown}
        aria-label="Scroll down"
        className="absolute z-[7] group"
        style={{
          bottom: '24px',
          right: '40px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          opacity: visible ? 1 : 0,
          transition: `opacity 1s ease 1.2s`,
        }}
      >
        <span
          className="text-white/50 group-hover:text-white/80 uppercase font-bold transition-colors"
          style={{ fontSize: '10px', letterSpacing: '0.25em', writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          Scroll
        </span>
        <div
          className="relative border border-white/30 group-hover:border-white/60 rounded-full transition-colors"
          style={{ width: '28px', height: '48px' }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2 rounded-full bg-primary"
            style={{ width: '4px', height: '10px', top: '8px', animation: 'hero-fade-up 1.5s ease infinite alternate' }}
          />
        </div>
      </button>

      {/* ── BOTTOM RED LINE ── */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary z-[7]" />
    </section>
  );
}
