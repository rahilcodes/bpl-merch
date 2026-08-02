'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

export function SignOutButton({ variant = 'outline' }: { variant?: 'outline' | 'ghost' | 'destructive' }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignOut() {
    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      toast.success('Signed out');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('Failed to sign out');
      setIsLoading(false);
    }
  }

  return (
    <Button variant={variant} onClick={handleSignOut} disabled={isLoading} className="gap-2">
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
      Sign Out
    </Button>
  );
}
