import type { Metadata } from 'next';
import { HeroSection } from '@/components/storefront/home/hero-section';

import { FeaturedDrops } from '@/components/storefront/home/featured-drops';
import { CategoriesSection } from '@/components/storefront/home/categories-section';
import { TeamsGrid } from '@/components/storefront/home/teams-grid';
import { PreorderCta } from '@/components/storefront/home/preorder-cta';
import { FeaturedProducts } from '@/components/storefront/home/featured-products';
import { TrustBar } from '@/components/storefront/home/trust-bar';

export const metadata: Metadata = {
  title: 'BPL Shop — Official Baseball League Merchandise',
  description:
    'Shop premium baseball league jerseys, caps, hoodies and apparel. Pre-order exclusive team drops and limited editions before they sell out.',
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustBar />

      <CategoriesSection />
      <FeaturedDrops />
      <TeamsGrid />
      <FeaturedProducts />
      <PreorderCta />
    </>
  );
}
