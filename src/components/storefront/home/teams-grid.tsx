import Link from 'next/link';
import { ArrowRight, Zap } from 'lucide-react';

const TEAMS = [
  { name: 'Chicago Bears',       slug: 'bears',   city: 'Chicago',        abbreviation: 'CHI', primaryColor: '#C41E3A', secondaryColor: '#1a1a2e', products: 24, founded: '1998' },
  { name: 'Philadelphia Eagles', slug: 'eagles',  city: 'Philadelphia',   abbreviation: 'PHI', primaryColor: '#004C54', secondaryColor: '#A5ACAF', products: 18, founded: '2001' },
  { name: 'Oklahoma Thunder',    slug: 'thunder', city: 'Oklahoma City',  abbreviation: 'OKC', primaryColor: '#002D62', secondaryColor: '#EF3B24', products: 21, founded: '2003' },
  { name: 'Minnesota Wolves',    slug: 'wolves',  city: 'Minneapolis',    abbreviation: 'MIN', primaryColor: '#0C2340', secondaryColor: '#78BE20', products: 16, founded: '2005' },
  { name: 'Atlanta Hawks',       slug: 'hawks',   city: 'Atlanta',        abbreviation: 'ATL', primaryColor: '#C1121F', secondaryColor: '#1a1a1a', products: 19, founded: '1999' },
  { name: 'Seattle Storm',       slug: 'storm',   city: 'Seattle',        abbreviation: 'SEA', primaryColor: '#005C5C', secondaryColor: '#C4CED3', products: 14, founded: '2002' },
];

export function TeamsGrid() {
  return (
    <section
      className="relative py-20 overflow-hidden"
      style={{ background: '#06090f' }}
    >
      {/* Giant watermark */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="font-display font-black text-white/[0.018] uppercase leading-none whitespace-nowrap"
          style={{ fontSize: 'clamp(10rem, 22vw, 20rem)', letterSpacing: '-0.04em' }}
        >
          THE LEAGUE
        </span>
      </div>

      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, #dc2626 30%, #dc2626 70%, transparent)' }} />

      <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="inline-block w-8 h-[2px] bg-red-500" />
              <span className="text-red-500 text-[11px] font-black uppercase tracking-[0.25em]">The League</span>
            </div>
            <h2
              className="font-display font-black text-white uppercase leading-none"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', letterSpacing: '-0.02em' }}
            >
              Shop By<br />
              <span style={{ WebkitTextStroke: '2px rgba(255,255,255,0.2)', color: 'transparent' }}>Team</span>
            </h2>
          </div>
          <Link
            href="/teams"
            className="hidden sm:inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/50 hover:text-white transition-colors group"
          >
            All Teams <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Team cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {TEAMS.map((team) => (
            <Link
              key={team.slug}
              href={`/teams/${team.slug}`}
              className="group relative overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02]"
              style={{
                background: '#0c1118',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              {/* Team color top bar */}
              <div className="h-[3px] w-full transition-all duration-300" style={{ background: team.primaryColor }} />

              {/* Card header with giant abbreviation */}
              <div
                className="relative flex items-center justify-center overflow-hidden"
                style={{ height: '100px', background: `${team.primaryColor}08` }}
              >
                {/* Giant faded abbrev */}
                <span
                  className="absolute font-display font-black leading-none select-none transition-transform duration-500 group-hover:scale-110"
                  style={{
                    fontSize: '5.5rem',
                    color: `${team.primaryColor}20`,
                    letterSpacing: '-0.04em',
                  }}
                >
                  {team.abbreviation}
                </span>

                {/* Circle badge */}
                <div
                  className="relative w-14 h-14 flex items-center justify-center font-display font-black text-white text-xl shadow-2xl transition-all duration-300 group-hover:scale-110 rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${team.primaryColor}, ${team.primaryColor}cc)`,
                    boxShadow: `0 4px 20px ${team.primaryColor}50`,
                  }}
                >
                  {team.abbreviation.slice(0, 2)}
                </div>
              </div>

              {/* Info */}
              <div className="p-3.5">
                <h3 className="text-white font-black text-sm leading-tight group-hover:text-red-400 transition-colors">
                  {team.name}
                </h3>
                <p className="text-white/30 text-[10px] uppercase tracking-wider mt-0.5">{team.city} · Est. {team.founded}</p>

                <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-white/30 text-[10px] uppercase tracking-wider">{team.products} products</span>
                  <span
                    className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all duration-200 translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    style={{ color: team.primaryColor }}
                  >
                    Shop <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Bottom team color bar slide on hover */}
              <div
                className="absolute bottom-0 left-0 right-0 h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                style={{ background: team.primaryColor }}
              />
            </Link>
          ))}
        </div>

        {/* Bottom CTA strip */}
        <div
          className="mt-8 flex items-center justify-between px-6 py-4"
          style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.15)' }}
        >
          <div className="flex items-center gap-3">
            <Zap className="w-4 h-4 text-red-500" />
            <span className="text-white/70 text-sm font-semibold">6 Teams · 100+ products · New drops every season</span>
          </div>
          <Link
            href="/teams"
            className="text-red-500 text-xs font-black uppercase tracking-widest hover:text-red-400 transition-colors flex items-center gap-1.5"
          >
            Explore All Teams <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
