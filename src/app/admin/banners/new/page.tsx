import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BannerForm } from './banner-form';

export const metadata: Metadata = { title: 'New Banner' };

export default function NewBannerPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/banners"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Banner</h1>
          <p className="text-muted-foreground text-sm">Create a storefront banner</p>
        </div>
      </div>
      <BannerForm />
    </div>
  );
}
