'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { LogOut, User as UserIcon, ShoppingBag, Settings, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

export function AccountClient({ user }: { user: User }) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const supabase = createSupabaseBrowserClient();

  const fullName = user.user_metadata?.full_name as string | undefined;
  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const initial = (fullName?.[0] ?? user.email?.[0] ?? 'U').toUpperCase();

  async function handleLogout() {
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    toast.success('Signed out successfully');
    router.push('/');
    router.refresh();
  }

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-muted/30">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shrink-0 overflow-hidden">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt={fullName ?? 'Avatar'} className="w-full h-full object-cover" />
              ) : (
                <span className="font-display text-2xl text-primary-foreground">{initial}</span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{fullName ?? 'My Account'}</h1>
              <p className="text-muted-foreground text-sm">{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Quick links */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Orders', icon: ShoppingBag, href: '/account/orders', description: 'View your order history' },
            { label: 'Profile', icon: UserIcon, href: '/account/profile', description: 'Update your details' },
            { label: 'Settings', icon: Settings, href: '/account/settings', description: 'Preferences & security' },
          ].map((item) => (
            <Card key={item.label} className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href={item.href}>
                <CardContent className="p-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>

        {/* Account info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Full Name</p>
                <p className="text-sm text-muted-foreground">{fullName ?? '—'}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Email Address</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Account Type</p>
                <p className="text-sm text-muted-foreground capitalize">{user.user_metadata?.role ?? 'Customer'}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Member Since</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-10">
              <ShoppingBag className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold text-foreground">No orders yet</p>
              <p className="text-sm text-muted-foreground mt-1">Your orders will appear here after you shop.</p>
              <Button className="mt-4" asChild>
                <Link href="/shop">Start Shopping</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sign out */}
        <div className="flex justify-end">
          <Button variant="outline" onClick={handleLogout} disabled={isLoggingOut} className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/5">
            <LogOut className="w-4 h-4" />
            {isLoggingOut ? 'Signing out...' : 'Sign Out'}
          </Button>
        </div>
      </div>
    </div>
  );
}
