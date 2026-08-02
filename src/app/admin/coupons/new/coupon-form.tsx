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

export function CouponForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    minimumOrderAmount: '',
    maximumDiscountAmount: '',
    usageLimit: '',
    isActive: true,
    startsAt: '',
    expiresAt: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.code || !form.discountValue) {
      toast.error('Code and discount value are required');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : '',
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : '',
        }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to create coupon', { description: error });
        return;
      }
      toast.success('Coupon created!');
      router.push('/admin/coupons');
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
        <CardHeader><CardTitle className="text-base">Coupon Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="code">Coupon Code *</Label>
              <Input id="code" value={form.code}
                onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') }))}
                placeholder="e.g. LAUNCH20" className="font-mono" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="discountType">Discount Type</Label>
              <select id="discountType" value={form.discountType}
                onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} rows={2}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Internal note about this coupon..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Discount Rules</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="discountValue">
              {form.discountType === 'percentage' ? 'Discount (%) *' : 'Discount Amount (USD) *'}
            </Label>
            <Input id="discountValue" type="number" step="0.01" min="0"
              max={form.discountType === 'percentage' ? 100 : undefined}
              value={form.discountValue}
              onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))}
              placeholder={form.discountType === 'percentage' ? '20' : '10.00'} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="minimumOrderAmount">Minimum Order (USD)</Label>
            <Input id="minimumOrderAmount" type="number" step="0.01" min="0" value={form.minimumOrderAmount}
              onChange={e => setForm(f => ({ ...f, minimumOrderAmount: e.target.value }))} placeholder="Optional" />
          </div>
          {form.discountType === 'percentage' && (
            <div className="space-y-1.5">
              <Label htmlFor="maximumDiscountAmount">Max Discount (USD)</Label>
              <Input id="maximumDiscountAmount" type="number" step="0.01" min="0" value={form.maximumDiscountAmount}
                onChange={e => setForm(f => ({ ...f, maximumDiscountAmount: e.target.value }))} placeholder="Optional cap" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="usageLimit">Usage Limit</Label>
            <Input id="usageLimit" type="number" min="1" value={form.usageLimit}
              onChange={e => setForm(f => ({ ...f, usageLimit: e.target.value }))} placeholder="Unlimited if empty" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Schedule</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="startsAt">Starts At</Label>
            <Input id="startsAt" type="datetime-local" value={form.startsAt}
              onChange={e => setForm(f => ({ ...f, startsAt: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="expiresAt">Expires At</Label>
            <Input id="expiresAt" type="datetime-local" value={form.expiresAt}
              onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-input" />
            <span className="text-sm font-medium">Active immediately</span>
          </label>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Coupon
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
