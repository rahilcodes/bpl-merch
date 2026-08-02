'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export function ShippingForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    minimumOrderAmount: '',
    estimatedDays: '',
    isActive: true,
    isFreeShipping: false,
    freeShippingThreshold: '',
    sortOrder: 0,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) {
      toast.error('Rule name is required');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: form.isFreeShipping ? 0 : form.price || 0 }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to create shipping rule', { description: error });
        return;
      }
      toast.success('Shipping rule created!');
      router.push('/admin/shipping');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader><CardTitle className="text-base">Rule Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Standard Shipping" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="estimatedDays">Estimated Delivery</Label>
              <Input id="estimatedDays" value={form.estimatedDays}
                onChange={e => setForm(f => ({ ...f, estimatedDays: e.target.value }))} placeholder="e.g. 5-7 business days" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} rows={2}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Shown to customers at checkout..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Pricing</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isFreeShipping}
              onChange={e => setForm(f => ({ ...f, isFreeShipping: e.target.checked }))}
              className="w-4 h-4 rounded border-input" />
            <span className="text-sm font-medium">Always free shipping</span>
          </label>
          <div className="grid sm:grid-cols-3 gap-4">
            {!form.isFreeShipping && (
              <div className="space-y-1.5">
                <Label htmlFor="price">Price (USD) *</Label>
                <Input id="price" type="number" step="0.01" min="0" value={form.price}
                  onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="9.99" required />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="minimumOrderAmount">Min Order (USD)</Label>
              <Input id="minimumOrderAmount" type="number" step="0.01" min="0" value={form.minimumOrderAmount}
                onChange={e => setForm(f => ({ ...f, minimumOrderAmount: e.target.value }))} placeholder="Optional" />
            </div>
            {!form.isFreeShipping && (
              <div className="space-y-1.5">
                <Label htmlFor="freeShippingThreshold">Free Over (USD)</Label>
                <Input id="freeShippingThreshold" type="number" step="0.01" min="0" value={form.freeShippingThreshold}
                  onChange={e => setForm(f => ({ ...f, freeShippingThreshold: e.target.value }))} placeholder="e.g. 150" />
              </div>
            )}
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-input" />
            <span className="text-sm font-medium">Active (available at checkout)</span>
          </label>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Rule
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
