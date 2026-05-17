import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, ArrowLeft, MapPin } from 'lucide-react';
import { ProductCard } from '@/components/storefront/product/product-card';
import { getStorefrontProducts, getAllTeams, getAllCategories } from '@/lib/db/queries';
import { CategoryIcon } from '@/components/storefront/category-icon';

interface TeamPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const dbTeams = await getAllTeams();
  return dbTeams.map((t: any) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: TeamPageProps): Promise<Metadata> {
  const { slug } = await params;
  const dbTeams = await getAllTeams();
  const team = dbTeams.find((t: any) => t.slug === slug);
  if (!team) return { title: 'Team Not Found' };
  return {
    title: `${team.name} Merchandise — BPL Shop`,
    description: `Shop official ${team.name} jerseys, caps, hoodies and more. Authentic BPL gear for ${team.city || 'fans'}.`,
  };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { slug } = await params;
  const [allProducts, dbTeams, dbCategories] = await Promise.all([
    getStorefrontProducts(),
    getAllTeams(),
    getAllCategories()
  ]);
  const team = dbTeams.find((t: any) => t.slug === slug);
  if (!team) notFound();

  const teamProducts = allProducts.filter((p: any) => p.teamSlug === slug);
  const byCategory = dbCategories.map(cat => ({
    ...cat,
    products: teamProducts.filter((p: any) => p.category === cat.slug),
  })).filter(cat => cat.products.length > 0);

  const preorderProducts = teamProducts.filter((p: any) => p.isPreorder);

  return (
    <div className="bg-background min-h-screen">
      {/* Team Hero */}
      <div
        className="relative py-16 overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${team.primaryColor || '#111'}20, ${team.secondaryColor || '#222'}10, transparent)` }}
      >
        {/* Watermark */}
        <div
          className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
          aria-hidden="true"
        >
          <span className="font-display text-[20rem] leading-none opacity-[0.04]" style={{ color: team.primaryColor || undefined }}>
            {team.abbreviation}
          </span>
        </div>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/teams" className="hover:text-foreground">Teams</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="font-medium" style={{ color: team.primaryColor || undefined }}>{team.name}</span>
          </nav>

          <div className="flex items-center gap-6 mt-4">
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-white font-display text-4xl shadow-xl border border-white/10"
              style={{ backgroundColor: team.primaryColor || undefined }}
            >
              {team.abbreviation?.slice(0, 2)}
            </div>
            <div>
              <h1 className="font-display text-4xl sm:text-5xl text-foreground mb-2">{team.name}</h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {team.city && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" /> {team.city}
                  </span>
                )}
                <span>Pro Team</span>
                <span>·</span>
                <span>{teamProducts.length} products</span>
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div className="flex flex-wrap gap-4 sm:gap-6 mt-8">
            {[
              { label: 'Manager', value: team.managerName || 'TBD' },
              { label: 'Roster Size', value: team.playerCount ? `${team.playerCount} Players` : 'TBD' },
              { label: 'Record (W-L)', value: `${team.wins}-${team.losses}` },
              { label: 'Total Products', value: teamProducts.length },
            ].map(stat => (
              <div key={stat.label} className="bg-background/40 backdrop-blur-md rounded-xl p-3 border border-border min-w-[120px]">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
                <p className="font-semibold text-sm text-foreground">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Pre-orders callout */}
        {preorderProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-1">Active Pre-Orders</p>
                <h2 className="font-display text-3xl text-foreground">Order Now, Ships Later</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {preorderProducts.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}

        {/* By category */}
        {byCategory.map((cat: any) => (
          <div key={cat.slug}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
                  <CategoryIcon icon={cat.slug as any} className="w-5 h-5" />
                </span>
                <h2 className="font-display text-3xl text-foreground">{cat.name}</h2>
              </div>
              <Link
                href={`/shop/${cat.slug}?team=${slug}`}
                className="text-sm text-primary hover:underline font-medium"
              >
                See all {cat.name} →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {cat.products.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        ))}

        {teamProducts.length === 0 && (
          <div className="text-center py-20">
            <span className="flex items-center justify-center w-20 h-20 rounded-3xl bg-muted text-muted-foreground mx-auto mb-6">
              <MapPin className="w-10 h-10" />
            </span>
            <p className="font-semibold text-foreground">Coming soon</p>
            <p className="text-sm text-muted-foreground mt-1">Merchandise for {team.name} is being prepared.</p>
            <Link href="/teams" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> All Teams
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
