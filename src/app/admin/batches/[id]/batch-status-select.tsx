'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
  { value: 'in_production', label: 'In Production' },
  { value: 'completed', label: 'Completed' },
  { value: 'shipped', label: 'Shipped' },
];

export function BatchStatusSelect({ batchId, status }: { batchId: string; status: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleChange(newStatus: string) {
    if (newStatus === status) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/batches/${batchId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
        toast.error('Failed to update status', { description: error });
        return;
      }
      toast.success(`Batch marked as ${newStatus.replace('_', ' ')}`);
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={status}
        disabled={isLoading}
        onChange={e => handleChange(e.target.value)}
        className="h-9 px-3 rounded-md border border-input bg-background text-sm font-medium"
      >
        {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
    </div>
  );
}
