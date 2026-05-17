import { Shield, Truck, RotateCcw, Clock } from 'lucide-react';

const TRUST_ITEMS = [
  { icon: Truck,      title: 'Free Shipping',       description: 'On all orders over RM75',                 stat: 'RM75+' },
  { icon: Shield,     title: 'Secure Checkout',      description: 'SSL encrypted & 100% safe',              stat: '256-bit' },
  { icon: RotateCcw,  title: 'Easy Returns',         description: '30-day hassle-free policy',              stat: '30 days' },
  { icon: Clock,      title: 'Live Order Tracking',  description: 'Real-time production updates',           stat: '24/7' },
];

export function TrustBar() {
  return (
    <section
      className="relative z-10 border-y"
      style={{ borderColor: 'rgba(255,255,255,0.06)', background: '#0a0e18' }}
    >
      {/* Subtle red accent at very top */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, #dc2626 30%, #dc2626 70%, transparent)' }} />

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          {TRUST_ITEMS.map((item, i) => (
            <div
              key={item.title}
              className="group relative flex items-center gap-4 py-5 px-4 lg:px-6 overflow-hidden"
              style={{ borderColor: 'rgba(255,255,255,0.06)' }}
            >
              {/* hover red sweep background */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'rgba(220,38,38,0.05)' }}
              />

              {/* Icon box */}
              <div
                className="relative shrink-0 w-10 h-10 flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)' }}
              >
                <item.icon className="w-4.5 h-4.5 text-red-500" style={{ width: '18px', height: '18px' }} />
              </div>

              <div className="relative min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-white text-[13px] font-black uppercase tracking-wide leading-tight truncate">{item.title}</p>
                </div>
                <p className="text-white/40 text-[11px] leading-tight">{item.description}</p>
              </div>

              {/* Big stat number — subtle background */}
              <div
                className="absolute right-3 top-1/2 -translate-y-1/2 font-display font-black text-white/[0.04] select-none pointer-events-none leading-none"
                style={{ fontSize: '2.8rem' }}
              >
                {item.stat}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
