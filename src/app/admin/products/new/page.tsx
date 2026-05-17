import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NewProductForm } from './new-product-form';
import { getAllTeams } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'New Product' };

export default async function NewProductPage() {
  const teams = await getAllTeams();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/products"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Product</h1>
          <p className="text-muted-foreground text-sm">Add a new product to your catalog</p>
        </div>
      </div>
      <NewProductForm teams={teams} />
    </div>
  );
}
