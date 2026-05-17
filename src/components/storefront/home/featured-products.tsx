import Link from 'next/link';
import { Package2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShoppingBag } from 'lucide-react';

const FEATURED_PRODUCTS = [
  {
    id: '1',
    name: 'Chicago Bears Authentic Jersey',
    team: 'Chicago Bears',
    slug: 'chicago-bears-authentic-jersey',
    price: 89.99,
    compareAtPrice: 109.99,
    isPreorder: true,
    estimatedShip: 'Jun 2025',
    status: 'preorder',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['#C41E3A', '#ffffff'],
    colorLabel: 'Home Red',
    category: 'Jerseys',
    bgColor: '#C41E3A',
    number: '23',
  },
  {
    id: '2',
    name: 'Eagles Pinstripe Away Jersey',
    team: 'Philadelphia Eagles',
    slug: 'eagles-pinstripe-away-jersey',
    price: 94.99,
    compareAtPrice: null,
    isPreorder: true,
    estimatedShip: 'Jul 2025',
    status: 'preorder',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#004C54', '#A5ACAF'],
    colorLabel: 'Away Teal',
    category: 'Jerseys',
    bgColor: '#004C54',
    number: '7',
  },
  {
    id: '3',
    name: 'Thunder Classic Snapback Cap',
    team: 'Oklahoma Thunder',
    slug: 'thunder-classic-snapback-cap',
    price: 44.99,
    compareAtPrice: 54.99,
    isPreorder: false,
    estimatedShip: null,
    status: 'active',
    sizes: ['One Size'],
    colors: ['#002D62', '#EF3B24'],
    colorLabel: 'Navy/Red',
    category: 'Caps',
    bgColor: '#002D62',
    number: null,
  },
  {
    id: '4',
    name: 'BPL League Bomber Jacket',
    team: 'All Teams',
    slug: 'bpl-league-bomber-jacket',
    price: 149.99,
    compareAtPrice: 179.99,
    isPreorder: true,
    estimatedShip: 'Aug 2025',
    status: 'preorder',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['#1a1a2e', '#C41E3A'],
    colorLabel: 'Black/Red',
    category: 'Jackets',
    bgColor: '#1a1a2e',
    number: null,
  },
  {
    id: '5',
    name: 'Wolves Fleece Hoodie',
    team: 'Minnesota Wolves',
    slug: 'wolves-fleece-hoodie',
    price: 79.99,
    compareAtPrice: null,
    isPreorder: false,
    estimatedShip: null,
    status: 'active',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#0C2340', '#78BE20'],
    colorLabel: 'Navy',
    category: 'Hoodies',
    bgColor: '#0C2340',
    number: null,
  },
  {
    id: '6',
    name: 'Hawks Home Batting Helmet',
    team: 'Atlanta Hawks',
    slug: 'hawks-home-batting-helmet',
    price: 124.99,
    compareAtPrice: null,
    isPreorder: true,
    estimatedShip: 'Sep 2025',
    status: 'preorder',
    sizes: ['S/M', 'L/XL'],
    colors: ['#C1121F'],
    colorLabel: 'Crimson',
    category: 'Equipment',
    bgColor: '#C1121F',
    number: null,
  },
  {
    id: '7',
    name: 'Storm Authentic Cap',
    team: 'Seattle Storm',
    slug: 'storm-authentic-cap',
    price: 39.99,
    compareAtPrice: 49.99,
    isPreorder: false,
    estimatedShip: null,
    status: 'active',
    sizes: ['One Size'],
    colors: ['#005C5C', '#C4CED3'],
    colorLabel: 'Teal',
    category: 'Caps',
    bgColor: '#005C5C',
    number: null,
  },
  {
    id: '8',
    name: 'Limited Edition All-Star Jersey',
    team: 'BPL All-Stars',
    slug: 'limited-edition-all-star-jersey',
    price: 119.99,
    compareAtPrice: 139.99,
    isPreorder: true,
    estimatedShip: 'Jul 2025',
    status: 'preorder',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#1a1a2e', '#C41E3A', '#f5c518'],
    colorLabel: 'All-Star Black',
    category: 'Jerseys',
    bgColor: '#1a1a2e',
    number: 'AS',
  },
];

function ProductCard({ product }: { product: (typeof FEATURED_PRODUCTS)[0] }) {
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <div className="group bg-card border border-border rounded-2xl overflow-hidden product-card-hover">
      {/* Image area */}
      <div className="block relative aspect-square overflow-hidden">
        {/* Full area link */}
        <Link href={`/products/${product.slug}`} className="absolute inset-0 z-10" aria-label={`View ${product.name}`} />

        {/* Color block bg */}
        <div
          className="absolute inset-0 transition-transform duration-500 group-hover:scale-105 pointer-events-none"
          style={{ backgroundColor: product.bgColor + '18' }}
        />

        {/* Center number/visual */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {product.number ? (
            <span
              className="font-display select-none transition-transform duration-300 group-hover:scale-110"
              style={{
                fontSize: '8rem',
                lineHeight: '1',
                color: product.bgColor + '25',
              }}
            >
              {product.number}
            </span>
          ) : (
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: product.bgColor + '30' }}
            >
              <Package2 className="w-8 h-8" style={{ color: product.bgColor }} />
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20 pointer-events-none">
          {product.isPreorder && (
            <Badge className="badge-preorder text-[10px]">Pre-Order</Badge>
          )}
          {discount && (
            <Badge variant="destructive" className="text-[10px]">
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Quick add overlay */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20">
          <Button size="sm" className="w-full gap-2 shadow-lg" asChild>
            <Link href={`/products/${product.slug}`}>
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.isPreorder ? 'Pre-Order' : 'Add to Cart'}
            </Link>
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center gap-1.5 mb-1.5">
          {product.colors.map((color, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full border border-border"
              style={{ backgroundColor: color }}
              title={product.colorLabel}
            />
          ))}
          <span className="text-[10px] text-muted-foreground font-medium">{product.colorLabel}</span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 mb-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-muted-foreground mb-3">{product.team}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-base text-foreground">
              RM{product.price.toFixed(2)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-muted-foreground line-through">
                RM{product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>
          {product.estimatedShip && (
            <span className="text-[10px] text-muted-foreground">Ships {product.estimatedShip}</span>
          )}
        </div>

        {/* Sizes */}
        <div className="flex gap-1 mt-3 flex-wrap">
          {product.sizes.slice(0, 5).map((size) => (
            <span
              key={size}
              className="px-2 py-0.5 rounded border border-border text-[10px] font-medium text-muted-foreground"
            >
              {size}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FeaturedProducts() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
              Trending Now
            </p>
            <h2 className="font-display text-4xl lg:text-5xl text-foreground">
              Fan Favorites
            </h2>
          </div>
          <Button variant="ghost" className="gap-2 hidden sm:flex" asChild>
            <Link href="/shop">
              Browse All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {FEATURED_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-10">
          <Button size="lg" variant="outline" className="gap-2" asChild>
            <Link href="/shop">
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
