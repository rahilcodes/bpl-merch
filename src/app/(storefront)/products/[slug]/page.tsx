import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  Star, Shield, Truck, Clock, ChevronRight, Heart, Share2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddToCartButton } from '@/components/storefront/product/add-to-cart-button';
import { SizeSelector } from '@/components/storefront/product/size-selector';
import { ProductGallery } from '@/components/storefront/product/product-gallery';
import { getStorefrontProducts } from '@/lib/db/queries';

// Enrich catalog products with PDP-specific fields
const PRODUCT_DETAILS: Record<string, { features: string[]; colors: { name: string; hex: string; slug: string }[]; preorderMessage?: string }> = {
  'blue-jersey': {
    features: [
      '100% performance polyester — breathable & moisture-wicking',
      'Officially sublimated team graphics (fade-resistant)',
      'Tailored athletic fit with stretch panels',
      'Reinforced collar and shoulder stitching',
      'Mesh side panel ventilation',
      'Machine washable — cold water, hang dry',
    ],
    colors: [
      { name: 'Royal Blue', hex: '#1a4fa0', slug: 'royal-blue' },
      { name: 'Away White', hex: '#f5f5f5', slug: 'away-white' },
    ],
    preorderMessage: 'This item is a pre-order. Payment is collected now. Manufacturing begins once the window closes. Expected ship date: Jul 2025.',
  },
  'green-jersey': {
    features: [
      '100% performance polyester — breathable & moisture-wicking',
      'Bold sublimated BPL team graphics (fade-resistant)',
      'Premium athletic fit with stretch side panels',
      'Reinforced collar and sleeve stitching',
      'Mesh ventilation panels for airflow',
      'Machine washable — cold water, hang dry',
    ],
    colors: [
      { name: 'Forest Green', hex: '#1a6b3a', slug: 'forest-green' },
      { name: 'Away White', hex: '#f5f5f5', slug: 'away-white' },
    ],
    preorderMessage: 'This item is a pre-order. Payment is collected now. Manufacturing begins once the window closes. Expected ship date: Aug 2025.',
  },
  'chicago-bears-home-jersey': {
    features: [
      '100% polyester moisture-wicking fabric',
      'Authentic on-field design',
      'Sublimated team graphics',
      'Reinforced collar and sleeve stitching',
      'Mesh side panel ventilation',
      'Machine washable',
    ],
    colors: [
      { name: 'Home Red', hex: '#C41E3A', slug: 'home-red' },
      { name: 'Away White', hex: '#ffffff', slug: 'away-white' },
    ],
    preorderMessage: 'This item is a pre-order. Your payment is collected now. Manufacturing begins once the window closes. Expected ship date: June 2025.',
  },
};

// Default features for products without explicit detail entries
const DEFAULT_FEATURES = [
  'Premium quality construction',
  'Official BPL licensed product',
  'Team graphics and branding',
  'Machine washable',
];

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const allProducts = await getStorefrontProducts();
  return allProducts.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const allProducts = await getStorefrontProducts();
  const product = allProducts.find(p => p.slug === slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.name,
    description: product.description?.slice(0, 160) ?? `Shop ${product.name} from ${product.team} at BPL Shop.`,
    openGraph: {
      title: `${product.name} | BPL Shop`,
      description: product.description?.slice(0, 160) ?? '',
      images: product.media?.[0]?.type === 'image' ? [product.media[0].src] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const allProducts = await getStorefrontProducts();
  const product = allProducts.find(p => p.slug === slug);
  if (!product) notFound();

  const details = PRODUCT_DETAILS[slug];
  const features = details?.features ?? DEFAULT_FEATURES;
  const colors = details?.colors ?? product.colors.map((c: any, i: number) => ({ ...c, slug: c.name.toLowerCase().replace(/\s+/g, '-') }));
  const preorderMessage = details?.preorderMessage ?? `This item ships ${product.estimatedShip}. Payment is collected now.`;

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <div className="bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border py-3">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href={`/shop/${product.category}`} className="hover:text-foreground transition-colors">{product.categoryLabel}</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href={`/teams/${product.teamSlug}`} className="hover:text-foreground transition-colors">{product.team}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16">
          {/* Gallery — real images + video */}
          <ProductGallery product={product} />

          {/* Product Info */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              {product.isPreorder && <Badge className="badge-preorder text-xs">Pre-Order</Badge>}
              {product.isLimited && (
                <Badge className="bg-amber-400 text-black font-bold text-[10px] uppercase tracking-wider">Limited Edition</Badge>
              )}
              <Badge variant="outline" className="text-[10px]">{product.team}</Badge>
              <Badge variant="outline" className="text-[10px]">{product.categoryLabel}</Badge>
            </div>

            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">{product.name}</h1>
              <p className="text-muted-foreground mt-1">{product.categoryLabel}</p>
            </div>

            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0.5">
                  {Array(5).fill(null).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating!) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-foreground">RM{product.price.toFixed(2)}</span>
              {product.compareAtPrice && (
                <>
                  <span className="text-xl text-muted-foreground line-through">RM{product.compareAtPrice.toFixed(2)}</span>
                  <Badge variant="destructive" className="text-xs font-bold">Save {discount}%</Badge>
                </>
              )}
            </div>

            <Separator />

            {/* Preorder notice */}
            {product.isPreorder && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-foreground">Pre-Order · Ships {product.estimatedShip}</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{preorderMessage}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Color selector */}
            {colors.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-foreground">
                    Color: <span className="font-normal text-muted-foreground">{colors[0].name}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {colors.map(color => (
                    <button
                      key={color.slug}
                      className="w-8 h-8 rounded-full border-2 border-border ring-2 ring-transparent hover:ring-primary transition-all focus:outline-none focus:ring-primary"
                      style={{ backgroundColor: color.hex }}
                      aria-label={color.name}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            <SizeSelector sizes={product.sizes} />

            {/* Actions */}
            <div className="flex gap-3">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                price={product.price}
                isPreorder={product.isPreorder}
                estimatedShipDate={product.estimatedShip}
                bgColor={product.bgColor}
              />
              <Button variant="outline" size="icon" className="shrink-0" aria-label="Save to wishlist">
                <Heart className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="icon" className="shrink-0" aria-label="Share">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { icon: Shield, label: 'Secure Payment' },
                { icon: Truck, label: 'Free over RM75' },
                { icon: Clock, label: 'Production Updates' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/50 text-center">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-medium">{label}</span>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <Tabs defaultValue="description" className="pt-2">
              <TabsList className="w-full">
                <TabsTrigger value="description" className="flex-1">Description</TabsTrigger>
                <TabsTrigger value="features" className="flex-1">Features</TabsTrigger>
                <TabsTrigger value="shipping" className="flex-1">Shipping</TabsTrigger>
              </TabsList>
              <TabsContent value="description" className="pt-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.description ?? `${product.name} — official BPL merchandise from ${product.team}.`}
                </p>
              </TabsContent>
              <TabsContent value="features" className="pt-4">
                <ul className="space-y-2">
                  {features.map(feature => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-primary mt-0.5">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="shipping" className="pt-4">
                <div className="space-y-3 text-sm text-muted-foreground">
                  {product.isPreorder ? (
                    <>
                      <p className="font-medium text-foreground">Pre-Order Shipping</p>
                      <p>This is a pre-order item. Your order will be collected with others and manufactured in batches. Expected ship date: {product.estimatedShip}.</p>
                      <p>You will receive email updates at each stage of production and shipping.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-foreground">Standard Shipping</p>
                      <p>Free shipping on orders over RM75. Standard: 5–7 business days.</p>
                      <p>Express options available at checkout.</p>
                    </>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
