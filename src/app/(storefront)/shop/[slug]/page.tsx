import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/storefront/product/product-card';
import { CATEGORIES } from '@/lib/data/catalog';
import { getStorefrontProducts } from '@/lib/db/queries';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return [
    { slug: 'jerseys' }, { slug: 'tshirts' }, { slug: 'hoodies' },
    { slug: 'caps' }, { slug: 'jackets' }, { slug: 'accessories' },
  ];
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES.find(c => c.slug === slug);
  if (!cat) return { title: 'Category Not Found' };
  return {
    title: `${cat.label} — BPL Shop`,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = CATEGORIES.find(c => c.slug === slug);
  if (!category) notFound();

  const allProducts = await getStorefrontProducts();
  const products = allProducts.filter((p: any) => p.category === slug);

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/shop" className="hover:text-foreground">Shop</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">{category.label}</span>
          </nav>
          <div className="flex items-baseline gap-4">
            <span className="text-4xl">{category.icon}</span>
            <div>
              <h1 className="font-display text-5xl text-foreground">{category.label}</h1>
              <p className="text-muted-foreground mt-1 text-sm">{category.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Quick links to other categories */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.filter(c => c.slug !== slug).map(cat => (
            <Link
              key={cat.slug}
              href={`/shop/${cat.slug}`}
              className="px-4 py-1.5 rounded-full border border-border text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {cat.icon} {cat.label}
            </Link>
          ))}
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          {products.length} products in <span className="font-semibold text-foreground">{category.label}</span>
        </p>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">{category.icon}</p>
            <p className="font-semibold text-foreground">Coming soon</p>
            <p className="text-sm text-muted-foreground mt-1">This category is being stocked up. Check back soon!</p>
            <Link href="/shop" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
