import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAllTeams, getAllProducts } from '@/lib/db/queries';
import { BatchForm } from './batch-form';

export const metadata: Metadata = { title: 'New Batch' };
export const dynamic = 'force-dynamic';

export default async function NewBatchPage() {
  const [teams, products] = await Promise.all([getAllTeams(), getAllProducts()]);
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/batches"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Production Batch</h1>
          <p className="text-muted-foreground text-sm">Open a pre-order window / production run</p>
        </div>
      </div>
      <BatchForm
        teams={teams.map(t => ({ id: t.id, name: t.name }))}
        products={products.map(p => ({ id: p.id, name: p.name }))}
      />
    </div>
  );
}
