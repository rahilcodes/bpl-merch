import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAllTeams } from '@/lib/db/queries';
import { CollectionForm } from './collection-form';

export const metadata: Metadata = { title: 'New Collection' };

export default async function NewCollectionPage() {
  const teams = await getAllTeams();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/collections"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Collection</h1>
          <p className="text-muted-foreground text-sm">Group products into a curated collection</p>
        </div>
      </div>
      <CollectionForm teams={teams} />
    </div>
  );
}
