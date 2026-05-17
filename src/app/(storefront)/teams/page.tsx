import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Users } from 'lucide-react';
import { getStorefrontProducts, getAllTeams } from '@/lib/db/queries';

export const metadata: Metadata = {
  title: 'Teams — BPL Shop',
  description: 'Shop official merchandise for every team in the Baseball Premier League.',
};

export default async function TeamsPage() {
  const [allProducts, dbTeams] = await Promise.all([
    getStorefrontProducts(),
    getAllTeams()
  ]);
  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-primary" />
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">The League</p>
          </div>
          <h1 className="font-display text-5xl text-foreground">Shop By Team</h1>
          <p className="text-muted-foreground mt-2 text-sm">Represent your team. Official gear for all 6 BPL teams.</p>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {dbTeams.map((team: any) => {
            const teamProducts = allProducts.filter((p: any) => p.teamSlug === team.slug);
            const preorders = teamProducts.filter((p: any) => p.isPreorder).length;
            return (
              <Link
                key={team.slug}
                href={`/teams/${team.slug}`}
                className="group relative rounded-3xl overflow-hidden border border-border hover:border-primary/40 hover:shadow-xl transition-all duration-300"
              >
                {/* Color background */}
                <div
                  className="h-40 relative flex items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${team.primaryColor || '#111'}25, ${team.secondaryColor || '#222'}15)` }}
                >
                  {/* Giant abbr watermark */}
                  <span
                    className="font-display text-8xl font-bold select-none transition-transform duration-300 group-hover:scale-110"
                    style={{ color: (team.primaryColor || '#111') + '25' }}
                  >
                    {team.abbreviation}
                  </span>
                  {/* Badge */}
                  <div
                    className="absolute top-4 left-4 w-14 h-14 rounded-2xl flex items-center justify-center text-white font-display text-xl shadow-lg"
                    style={{ backgroundColor: team.primaryColor || '#111' }}
                  >
                    {team.abbreviation?.slice(0, 2)}
                  </div>
                  {preorders > 0 && (
                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                      {preorders} Pre-Orders
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-5">
                  <h2 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{team.name}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">{team.city || 'League'} · Pro Team</p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="font-bold text-foreground text-sm">{teamProducts.length}</p>
                        <p className="text-[10px] text-muted-foreground">Products</p>
                      </div>
                      {preorders > 0 && (
                        <>
                          <div className="h-6 w-px bg-border" />
                          <div className="text-center">
                            <p className="font-bold text-primary text-sm">{preorders}</p>
                            <p className="text-[10px] text-muted-foreground">Pre-Orders</p>
                          </div>
                        </>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      Shop Now <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* League-wide merch section */}
        <div className="mt-12 rounded-3xl border border-border bg-muted/30 p-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">League-Wide</p>
              <h2 className="font-display text-3xl text-foreground">BPL Official Merchandise</h2>
              <p className="text-muted-foreground mt-1 text-sm max-w-md">
                Gear that represents the entire league — for fans of the sport, not just one team.
              </p>
            </div>
            <Link
              href="/shop?team=league"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors"
            >
              Shop League Gear <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
