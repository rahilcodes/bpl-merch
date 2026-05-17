import type { Metadata } from 'next';
import { Navbar } from '@/components/storefront/navbar';
import { Footer } from '@/components/storefront/footer';
import { getAllTeams, getAllCategories } from '@/lib/db/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: 'BPL Shop — Official Baseball League Merchandise',
    template: '%s | BPL Shop',
  },
};

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [teams, categories] = await Promise.all([
    getAllTeams(),
    getAllCategories()
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar teams={teams} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer teams={teams} categories={categories} />
    </div>
  );
}
