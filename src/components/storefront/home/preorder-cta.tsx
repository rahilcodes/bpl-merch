import Link from 'next/link';
import { ArrowRight, Clock, Package, CheckCircle2, ShoppingBag } from 'lucide-react';

const STEPS = [
  {
    icon: ShoppingBag,
    step: '01',
    title: 'Lock Your Order',
    description: 'Choose your team, your gear, and secure your pre-order during the drop window.',
    color: '#dc2626',
  },
  {
    icon: Package,
    step: '02',
    title: 'We Batch & Build',
    description: 'Orders are grouped and sent to production — zero waste, every item has an owner.',
    color: '#f59e0b',
  },
  {
    icon: Clock,
    step: '03',
    title: 'Track It Live',
    description: 'Follow real-time production updates from manufacturing through fulfillment.',
    color: '#6366f1',
  },
  {
    icon: CheckCircle2,
    step: '04',
    title: 'Gear Delivered',
    description: 'Premium merch ships straight to your door on the confirmed date. No surprises.',
    color: '#22c55e',
  },
];

export function PreorderCta() {
  return (
    <section
      className="relative py-24 overflow-hidden"
      style={{ background: '#06090f' }}
    >
      {/* Background diagonal stripes */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255,255,255,0.3) 40px, rgba(255,255,255,0.3) 42px)',
        }}
      />

      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, #dc2626 30%, #dc2626 70%, transparent)' }} />

      {/* Giant watermark */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="font-display font-black text-white/[0.02] uppercase leading-none whitespace-nowrap"
          style={{ fontSize: 'clamp(8rem, 20vw, 18rem)', letterSpacing: '-0.04em' }}
        >
          PROMISE
        </span>
      </div>

      <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="inline-block w-8 h-[2px] bg-red-500" />
            <span className="text-red-500 text-[11px] font-black uppercase tracking-[0.25em]">How It Works</span>
            <span className="inline-block w-8 h-[2px] bg-red-500" />
          </div>
          <h2
            className="font-display font-black text-white uppercase leading-none mb-4"
            style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.5rem)', letterSpacing: '-0.02em' }}
          >
            The Pre-Order
            <br />
            <span style={{ WebkitTextStroke: '2px rgba(255,255,255,0.2)', color: 'transparent' }}>Promise</span>
          </h2>
          <p className="text-white/40 text-base max-w-lg mx-auto leading-relaxed">
            We don&apos;t manufacture merch without a home. Every item is built specifically for a fan who ordered it — no overstock, no waste.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {STEPS.map((step, index) => (
            <div
              key={step.step}
              className="group relative p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              {/* Top color bar */}
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: step.color }} />

              {/* Step number watermark */}
              <div
                className="absolute top-3 right-4 font-display font-black text-white/[0.04] leading-none select-none"
                style={{ fontSize: '4rem' }}
              >
                {step.step}
              </div>

              {/* Icon */}
              <div
                className="w-12 h-12 flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110"
                style={{ background: `${step.color}15`, border: `1px solid ${step.color}30` }}
              >
                <step.icon className="w-5 h-5" style={{ color: step.color }} />
              </div>

              {/* Content */}
              <div className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: step.color }}>
                Step {index + 1}
              </div>
              <h3 className="text-white font-black text-base mb-2 leading-tight">{step.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{step.description}</p>

              {/* Connector arrow for desktop */}
              {index < STEPS.length - 1 && (
                <div
                  className="hidden lg:block absolute -right-[14px] top-1/2 -translate-y-1/2 z-10 text-white/10"
                  style={{ fontSize: '1.5rem' }}
                >
                  ›
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA block */}
        <div
          className="relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 px-8 py-7"
          style={{
            background: 'linear-gradient(135deg, rgba(220,38,38,0.12), rgba(220,38,38,0.04))',
            border: '1px solid rgba(220,38,38,0.2)',
          }}
        >
          {/* Diagonal pattern inside */}
          <div
            className="absolute inset-0 opacity-[0.05] pointer-events-none"
            style={{ backgroundImage: 'repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(220,38,38,0.5) 10px, rgba(220,38,38,0.5) 12px)' }}
          />

          <div className="relative">
            <p className="text-white font-black text-xl mb-1">Ready to pre-order your gear?</p>
            <p className="text-white/40 text-sm">Secure your limited drop before the window closes.</p>
          </div>

          <div className="relative flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link
              href="/shop?filter=preorder"
              className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white hover:opacity-90 transition-all group px-7 py-3.5"
              style={{ background: '#dc2626' }}
            >
              Browse Pre-Orders <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/50 hover:text-white transition-colors px-7 py-3.5"
              style={{ border: '1px solid rgba(255,255,255,0.12)' }}
            >
              Learn More
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
