import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShippingForm } from './shipping-form';

export const metadata: Metadata = { title: 'New Shipping Rule' };

export default function NewShippingRulePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/shipping"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Shipping Rule</h1>
          <p className="text-muted-foreground text-sm">Add a shipping method for checkout</p>
        </div>
      </div>
      <ShippingForm />
    </div>
  );
}
