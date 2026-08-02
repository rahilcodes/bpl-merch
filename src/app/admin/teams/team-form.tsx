'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export interface TeamFormData {
  id?: string;
  name: string;
  slug: string;
  city: string;
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl: string;
  bannerUrl: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
}

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const EMPTY: TeamFormData = {
  name: '', slug: '', city: '', abbreviation: '',
  primaryColor: '#dc2626', secondaryColor: '#111111',
  logoUrl: '', bannerUrl: '', description: '', isActive: true, sortOrder: 0,
};

export function TeamForm({ initial }: { initial?: TeamFormData }) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [form, setForm] = useState<TeamFormData>(initial ?? EMPTY);

  function handleNameChange(name: string) {
    setForm(f => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) {
      toast.error('Team name is required');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(isEdit ? `/api/admin/teams/${initial!.id}` : '/api/admin/teams', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error(isEdit ? 'Failed to update team' : 'Failed to create team', { description: error });
        return;
      }
      toast.success(isEdit ? 'Team updated!' : 'Team created!');
      router.push('/admin/teams');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${form.name}"? Products linked to this team will be unassigned.`)) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/teams/${initial!.id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete team');
        return;
      }
      toast.success('Team deleted');
      router.push('/admin/teams');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader><CardTitle className="text-base">Team Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Team Name *</Label>
              <Input id="name" value={form.name} onChange={e => handleNameChange(e.target.value)} placeholder="e.g. Karachi Bears" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">URL Slug</Label>
              <Input id="slug" value={form.slug}
                onChange={e => { setSlugTouched(true); setForm(f => ({ ...f, slug: e.target.value })); }}
                placeholder="karachi-bears" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="e.g. Karachi" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="abbreviation">Abbreviation</Label>
              <Input id="abbreviation" value={form.abbreviation} maxLength={5}
                onChange={e => setForm(f => ({ ...f, abbreviation: e.target.value.toUpperCase() }))} placeholder="e.g. KB" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sortOrder">Sort Order</Label>
              <Input id="sortOrder" type="number" value={form.sortOrder}
                onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) || 0 }))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} rows={3}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Short team bio..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Branding</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="primaryColor">Primary Color</Label>
              <div className="flex gap-2">
                <input id="primaryColor" type="color" value={form.primaryColor || '#dc2626'}
                  onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))}
                  className="h-10 w-14 rounded-md border border-input bg-background p-1 cursor-pointer" />
                <Input value={form.primaryColor} onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))} placeholder="#dc2626" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="secondaryColor">Secondary Color</Label>
              <div className="flex gap-2">
                <input id="secondaryColor" type="color" value={form.secondaryColor || '#111111'}
                  onChange={e => setForm(f => ({ ...f, secondaryColor: e.target.value }))}
                  className="h-10 w-14 rounded-md border border-input bg-background p-1 cursor-pointer" />
                <Input value={form.secondaryColor} onChange={e => setForm(f => ({ ...f, secondaryColor: e.target.value }))} placeholder="#111111" />
              </div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input id="logoUrl" value={form.logoUrl} onChange={e => setForm(f => ({ ...f, logoUrl: e.target.value }))} placeholder="https://... or /teams/logo.png" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bannerUrl">Banner URL</Label>
              <Input id="bannerUrl" value={form.bannerUrl} onChange={e => setForm(f => ({ ...f, bannerUrl: e.target.value }))} placeholder="https://... or /teams/banner.png" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-input" />
            <span className="text-sm font-medium">Active (visible on storefront)</span>
          </label>
        </CardContent>
      </Card>

      <div className={`flex items-center ${isEdit ? 'justify-between' : ''} gap-3`}>
        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading || isDeleting} className="gap-2">
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Team'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading || isDeleting}>
            Cancel
          </Button>
        </div>
        {isEdit && (
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={isLoading || isDeleting} className="gap-2">
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Delete Team
          </Button>
        )}
      </div>
    </form>
  );
}
