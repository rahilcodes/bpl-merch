'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

/**
 * Shared row actions for admin list tables. `endpoint` is the resource URL,
 * e.g. /api/admin/banners/<id>. Toggle sends PATCH { isActive }, delete sends DELETE.
 */
export function ToggleActiveButton({ endpoint, isActive }: { endpoint: string; isActive: boolean }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function toggle() {
    setIsLoading(true);
    try {
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to update', { description: error });
        return;
      }
      toast.success(isActive ? 'Deactivated' : 'Activated');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      disabled={isLoading}
      title={isActive ? 'Deactivate' : 'Activate'}
    >
      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Power className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />}
    </Button>
  );
}

export function DeleteButton({ endpoint, label }: { endpoint: string; label: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function remove() {
    if (!confirm(`Delete "${label}"? This cannot be undone.`)) return;
    setIsLoading(true);
    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to delete', { description: error });
        return;
      }
      toast.success('Deleted');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={remove} disabled={isLoading} title="Delete">
      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />}
    </Button>
  );
}
