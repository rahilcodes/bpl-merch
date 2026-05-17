import type { Metadata } from 'next';
import { ShopClient } from '@/components/storefront/shop/shop-client';
import { Filter } from 'lucide-react';
import { getStorefrontProducts, getAllTeams, getAllCategories } from '@/lib/db/queries';

export const metadata: Metadata = {
  title: 'Shop — BPL Official Merchandise',
  description: 'Browse all BPL baseball jerseys, caps, hoodies, and exclusive limited drops. Filter by team, category, or availability.',
};

interface ShopPageProps {
  searchParams: Promise<{ category?: string; team?: string; filter?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const [products, teams, categories] = await Promise.all([
    getStorefrontProducts(),
    getAllTeams(),
    getAllCategories()
  ]);

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-2">
            <Filter className="w-5 h-5 text-primary" />
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">BPL Shop</p>
          </div>
          <h1 className="font-display text-5xl text-foreground">All Gear</h1>
          <p className="text-muted-foreground mt-2 text-sm max-w-lg">
            Every jersey, cap, hoodie, and accessory — sorted by team, category, or availability.
          </p>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <ShopClient
          products={products as any}
          teams={teams as any}
          categories={categories as any}
          initialCategory={params.category}
          initialTeam={params.team}
          initialFilter={params.filter}
        />
      </div>
    </div>
  );
}
