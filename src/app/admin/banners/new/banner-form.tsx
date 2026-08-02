'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

const POSITIONS = [
  { value: 'hero', label: 'Hero' },
  { value: 'announcement', label: 'Announcement Bar' },
  { value: 'mid_page', label: 'Mid Page' },
  { value: 'promotional', label: 'Promotional' },
];

export function BannerForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    mobileImageUrl: '',
    ctaText: '',
    ctaUrl: '',
    position: 'hero',
    isActive: true,
    startsAt: '',
    endsAt: '',
    sortOrder: 0,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title) {
      toast.error('Banner title is required');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : '',
          endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : '',
        }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to create banner', { description: error });
        return;
      }
      toast.success('Banner created!');
      router.push('/admin/banners');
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
        <CardHeader><CardTitle className="text-base">Content</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Season 1 Drop Is Live" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input id="subtitle" value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))}
                placeholder="e.g. Limited stock — grab your jersey" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ctaText">CTA Text</Label>
              <Input id="ctaText" value={form.ctaText} onChange={e => setForm(f => ({ ...f, ctaText: e.target.value }))}
                placeholder="e.g. Shop Now" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ctaUrl">CTA URL</Label>
              <Input id="ctaUrl" value={form.ctaUrl} onChange={e => setForm(f => ({ ...f, ctaUrl: e.target.value }))}
                placeholder="e.g. /shop or https://..." />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Media & Placement</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input id="imageUrl" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                placeholder="https://... or /banners/hero.png" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mobileImageUrl">Mobile Image URL</Label>
              <Input id="mobileImageUrl" value={form.mobileImageUrl} onChange={e => setForm(f => ({ ...f, mobileImageUrl: e.target.value }))}
                placeholder="Optional mobile variant" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="position">Position</Label>
              <select id="position" value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                {POSITIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sortOrder">Sort Order</Label>
              <Input id="sortOrder" type="number" value={form.sortOrder}
                onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) || 0 }))} />
            </div>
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
            <Label htmlFor="endsAt">Ends At</Label>
            <Input id="endsAt" type="datetime-local" value={form.endsAt}
              onChange={e => setForm(f => ({ ...f, endsAt: e.target.value }))} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-input" />
            <span className="text-sm font-medium">Active</span>
          </label>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Banner
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
