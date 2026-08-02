'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

type Team = { id: string; name: string; slug: string };

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  basePrice: string;
  compareAtPrice: string | null;
  teamId: string | null;
  status: string;
  isPreorder: boolean;
  isFeatured: boolean;
  isLimitedEdition: boolean;
  estimatedShipDate: string | null;
}

const CATEGORIES = [
  { value: 'jerseys', label: 'Jerseys' },
  { value: 'tshirts', label: 'T-Shirts' },
  { value: 'hoodies', label: 'Hoodies' },
  { value: 'caps', label: 'Caps' },
  { value: 'jackets', label: 'Jackets' },
  { value: 'accessories', label: 'Accessories' },
];

const STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'preorder', label: 'Pre-Order' },
  { value: 'sold_out', label: 'Sold Out' },
  { value: 'archived', label: 'Archived' },
];

export function EditProductForm({
  product,
  teams,
  existingSizes,
  existingImages = [],
  currentCategory = 'jerseys',
  existingTags = [],
}: {
  product: ProductRow;
  teams: Team[];
  existingSizes: string[];
  existingImages?: string[];
  currentCategory?: string;
  existingTags?: string[];
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [form, setForm] = useState({
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    basePrice: product.basePrice,
    compareAtPrice: product.compareAtPrice ?? '',
    teamId: product.teamId ?? '',
    status: product.status,
    isPreorder: product.isPreorder,
    isFeatured: product.isFeatured,
    isLimitedEdition: product.isLimitedEdition,
    estimatedShipDate: product.estimatedShipDate ?? '',
    tags: existingTags.join(', '),
  });
  const [category, setCategory] = useState(currentCategory);
  const [sizes, setSizes] = useState<string[]>(existingSizes.length > 0 ? existingSizes : ['S', 'M', 'L', 'XL']);
  const [customSize, setCustomSize] = useState('');
  const [images, setImages] = useState<string[]>(existingImages);
  const [customImage, setCustomImage] = useState('');

  function addSize() {
    if (customSize && !sizes.includes(customSize)) {
      setSizes(s => [...s, customSize]);
      setCustomSize('');
    }
  }

  function removeSize(size: string) {
    setSizes(s => s.filter(x => x !== size));
  }

  function addImage() {
    if (customImage && !images.includes(customImage)) {
      setImages(img => [...img, customImage]);
      setCustomImage('');
    }
  }

  function removeImage(url: string) {
    setImages(img => img.filter(x => x !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.basePrice) {
      toast.error('Name and price are required');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, category, sizes, images }),
      });

      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to update product', { description: error });
        return;
      }

      toast.success('Product updated!');
      router.push('/admin/products');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete product');
        return;
      }
      toast.success('Product deleted');
      router.push('/admin/products');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {/* Basic Info */}
      <Card>
        <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Product Name *</Label>
              <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">URL Slug</Label>
              <Input id="slug" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags</Label>
            <Input id="tags" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              placeholder="Comma separated, e.g. jersey, season-1, home-kit" />
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader><CardTitle className="text-base">Pricing</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="basePrice">Base Price (USD) *</Label>
            <Input id="basePrice" type="number" step="0.01" min="0" value={form.basePrice}
              onChange={e => setForm(f => ({ ...f, basePrice: e.target.value }))} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="compareAtPrice">Compare-At Price (optional)</Label>
            <Input id="compareAtPrice" type="number" step="0.01" min="0" value={form.compareAtPrice}
              onChange={e => setForm(f => ({ ...f, compareAtPrice: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      {/* Organization */}
      <Card>
        <CardHeader><CardTitle className="text-base">Organization</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Status</Label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
              {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Team</Label>
            <select value={form.teamId} onChange={e => setForm(f => ({ ...f, teamId: e.target.value }))}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
              <option value="">No Team (League)</option>
              {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Media URLs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Media URLs (Images / Videos)</CardTitle>
          <p className="text-sm text-muted-foreground">Add full URLs for images (e.g. /products/blue-jersey/front.png). The first image will be used as the primary thumbnail.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2">
            {images.map((url, idx) => (
              <div key={url} className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-border bg-muted/20 text-sm">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="text-muted-foreground w-4">{idx + 1}.</span>
                  <span className="truncate" title={url}>{url}</span>
                </div>
                <button type="button" onClick={() => removeImage(url)} className="text-muted-foreground hover:text-destructive shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {images.length === 0 && (
              <p className="text-sm text-muted-foreground italic">No media added yet.</p>
            )}
          </div>
          <div className="flex gap-2 pt-2">
            <Input value={customImage} onChange={e => setCustomImage(e.target.value)}
              placeholder="e.g. https://example.com/image.png" className="flex-1"
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addImage(); }}} />
            <Button type="button" variant="outline" onClick={addImage}>
              Add Media
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sizes */}
      <Card>
        <CardHeader><CardTitle className="text-base">Sizes</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {sizes.map(size => (
              <div key={size} className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-muted/50 text-sm">
                {size}
                <button type="button" onClick={() => removeSize(size)} className="text-muted-foreground hover:text-destructive ml-1">
                  <Minus className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input value={customSize} onChange={e => setCustomSize(e.target.value)}
              placeholder="Add size (e.g. Youth M)" className="max-w-xs"
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSize(); }}} />
            <Button type="button" variant="outline" size="sm" onClick={addSize}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Flags */}
      <Card>
        <CardHeader><CardTitle className="text-base">Flags</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
          {[
            { key: 'isPreorder', label: 'Pre-Order' },
            { key: 'isFeatured', label: 'Featured' },
            { key: 'isLimitedEdition', label: 'Limited Edition' },
          ].map(flag => (
            <label key={flag.key} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox"
                checked={form[flag.key as keyof typeof form] as boolean}
                onChange={e => setForm(f => ({ ...f, [flag.key]: e.target.checked }))}
                className="w-4 h-4 rounded border-input" />
              <span className="text-sm font-medium">{flag.label}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      {form.isPreorder && (
        <Card>
          <CardHeader><CardTitle className="text-base">Pre-Order Details</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              <Label htmlFor="estimatedShipDate">Estimated Ship Date</Label>
              <Input id="estimatedShipDate" value={form.estimatedShipDate}
                onChange={e => setForm(f => ({ ...f, estimatedShipDate: e.target.value }))}
                placeholder="e.g. Jul 2025" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading || isDeleting} className="gap-2">
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Changes
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading || isDeleting}>
            Cancel
          </Button>
        </div>

        <Separator orientation="vertical" className="h-8" />

        <Button type="button" variant="destructive" onClick={handleDelete}
          disabled={isLoading || isDeleting} className="gap-2">
          {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          Delete Product
        </Button>
      </div>
    </form>
  );
}
