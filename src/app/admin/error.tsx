'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Admin page error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <AlertTriangle className="w-6 h-6 text-red-600" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">Something went wrong</h2>
      <p className="text-sm text-muted-foreground mt-1 max-w-md">
        This page failed to load. It&apos;s usually a temporary database connection issue —
        check that your Supabase project is running, then try again.
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground/60 font-mono mt-2">Ref: {error.digest}</p>
      )}
      <Button onClick={reset} className="mt-6 gap-2">
        <RotateCw className="w-4 h-4" />
        Try Again
      </Button>
    </div>
  );
}
