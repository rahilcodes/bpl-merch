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

type Option = { id: string; name: string };

export function BatchForm({ teams, products }: { teams: Option[]; products: Option[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    teamId: '',
    productId: '',
    closeDate: '',
    estimatedProductionDate: '',
    estimatedShipDate: '',
    notes: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) {
      toast.error('Batch name is required');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          closeDate: form.closeDate ? new Date(form.closeDate).toISOString() : '',
          estimatedProductionDate: form.estimatedProductionDate ? new Date(form.estimatedProductionDate).toISOString() : '',
          estimatedShipDate: form.estimatedShipDate ? new Date(form.estimatedShipDate).toISOString() : '',
        }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to create batch', { description: error });
        return;
      }
      toast.success('Batch created!');
      router.push('/admin/batches');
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
        <CardHeader><CardTitle className="text-base">Batch Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Batch Name *</Label>
            <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Season 1 Jerseys — Batch 2" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} rows={2}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="What's being produced in this run..." />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="team">Team</Label>
              <select id="team" value={form.teamId} onChange={e => setForm(f => ({ ...f, teamId: e.target.value }))}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                <option value="">All Teams</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product">Product</Label>
              <select id="product" value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                <option value="">All Products</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="closeDate">Order Window Closes</Label>
            <Input id="closeDate" type="datetime-local" value={form.closeDate}
              onChange={e => setForm(f => ({ ...f, closeDate: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="estimatedProductionDate">Est. Production Start</Label>
            <Input id="estimatedProductionDate" type="datetime-local" value={form.estimatedProductionDate}
              onChange={e => setForm(f => ({ ...f, estimatedProductionDate: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="estimatedShipDate">Est. Ship Date</Label>
            <Input id="estimatedShipDate" type="datetime-local" value={form.estimatedShipDate}
              onChange={e => setForm(f => ({ ...f, estimatedShipDate: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
        <CardContent>
          <Textarea value={form.notes} rows={3}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            placeholder="Internal notes for this batch..." />
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Batch
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
