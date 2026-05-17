'use client';

import { useState, useMemo } from 'react';
import { Filter, SlidersHorizontal, ChevronDown, Search, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/storefront/product/product-card';
import { CATEGORIES, TEAMS } from '@/lib/data/catalog';
import type { Product } from '@/lib/data/catalog';
import { CategoryIcon } from '@/components/storefront/category-icon';
import { cn } from '@/lib/utils';

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Newest', value: 'newest' },
];

interface ShopClientProps {
  products: Product[];
  teams: any[];
  categories: any[];
  initialCategory?: string;
  initialTeam?: string;
  initialFilter?: string;
}

export function ShopClient({ products, teams, categories, initialCategory, initialTeam, initialFilter }: ShopClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory ?? 'all');
  const [selectedTeam, setSelectedTeam] = useState<string>(initialTeam ?? 'all');
  const [selectedStatus, setSelectedStatus] = useState<string>(initialFilter === 'preorder' ? 'preorder' : 'all');
  const [sortBy, setSortBy] = useState('featured');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = [...products];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q)
      );
    }
    if (selectedCategory !== 'all') result = result.filter(p => p.category === selectedCategory);
    if (selectedTeam !== 'all') result = result.filter(p => p.teamSlug === selectedTeam);
    if (selectedStatus === 'preorder') result = result.filter(p => p.isPreorder);
    if (selectedStatus === 'in-stock') result = result.filter(p => !p.isPreorder && p.status === 'active');
    if (selectedStatus === 'limited') result = result.filter(p => p.isLimited);

    switch (sortBy) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)); break;
      case 'featured': result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)); break;
    }

    return result;
  }, [search, selectedCategory, selectedTeam, selectedStatus, sortBy, products]);

  const activeFilters = [
    selectedCategory !== 'all' && categories.find(c => c.slug === selectedCategory)?.name,
    selectedTeam !== 'all' && (selectedTeam === 'league' ? 'League-Wide' : teams.find(t => t.slug === selectedTeam)?.name),
    selectedStatus !== 'all' && selectedStatus,
  ].filter(Boolean) as string[];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search products, teams..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 h-10 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="h-10 pl-3 pr-8 rounded-xl border border-border bg-background text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>

        {/* Filter toggle mobile */}
        <Button variant="outline" className="sm:hidden gap-2" onClick={() => setShowFilters(v => !v)}>
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilters.length > 0 && <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5">{activeFilters.length}</Badge>}
        </Button>
      </div>

      {/* Active filter badges */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {activeFilters.map(f => (
            <Badge key={f} variant="secondary" className="gap-1 cursor-pointer text-xs" onClick={() => {
              if (categories.find(c => c.name === f)) setSelectedCategory('all');
              else if (teams.find(t => t.name === f) || f === 'League-Wide') setSelectedTeam('all');
              else setSelectedStatus('all');
            }}>
              {f} ✕
            </Badge>
          ))}
          <button onClick={() => { setSelectedCategory('all'); setSelectedTeam('all'); setSelectedStatus('all'); }}
            className="text-xs text-muted-foreground hover:text-primary underline">
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={cn('w-56 shrink-0 space-y-7', showFilters ? 'block' : 'hidden sm:block')}>
          {/* Category */}
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Category</p>
            <ul className="space-y-1">
              <li>
                <button onClick={() => setSelectedCategory('all')}
                  className={cn('w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors', selectedCategory === 'all' ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted')}>
                  All Categories
                </button>
              </li>
              {categories.map(cat => {
                const count = products.filter(p => p.category === cat.slug).length;
                return (
                <li key={cat.slug}>
                  <button onClick={() => setSelectedCategory(cat.slug)}
                    className={cn('w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center justify-between', selectedCategory === cat.slug ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted')}>
                    <span className="flex items-center gap-2"><CategoryIcon icon={cat.slug as any} className="w-4 h-4" /> {cat.name}</span>
                    <span className="text-[10px] opacity-60">{count}</span>
                  </button>
                </li>
              )})}
            </ul>
          </div>

          {/* Team */}
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Team</p>
            <ul className="space-y-1">
              <li>
                <button onClick={() => setSelectedTeam('all')}
                  className={cn('w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors', selectedTeam === 'all' ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted')}>
                  All Teams
                </button>
              </li>
              {teams.map(team => (
                <li key={team.slug}>
                  <button onClick={() => setSelectedTeam(team.slug)}
                    className={cn('w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-2', selectedTeam === team.slug ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted')}>
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: team.primaryColor || '#666' }} />
                    {team.name}
                  </button>
                </li>
              ))}
              <li>
                <button onClick={() => setSelectedTeam('league')}
                  className={cn('w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors', selectedTeam === 'league' ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted')}>
                  <span className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 shrink-0" />
                    League-Wide
                  </span>
                </button>
              </li>
            </ul>
          </div>

          {/* Status */}
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Availability</p>
            <ul className="space-y-1">
              {[['all', 'All Items'], ['in-stock', 'In Stock'], ['preorder', 'Pre-Order'], ['limited', 'Limited Edition']].map(([val, label]) => (
                <li key={val}>
                  <button onClick={() => setSelectedStatus(val)}
                    className={cn('w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors', selectedStatus === val ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted')}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground mb-5">
            Showing <span className="font-semibold text-foreground">{filtered.length}</span> products
          </p>
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Search className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
              <p className="font-semibold text-foreground">No products found</p>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search query</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
