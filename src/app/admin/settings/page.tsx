import type { Metadata } from 'next';
import { CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getInitials } from '@/lib/utils';
import { SignOutButton } from '@/components/admin/sign-out-button';

export const metadata: Metadata = { title: 'Settings' };
export const dynamic = 'force-dynamic';

function isConfigured(value: string | undefined) {
  return Boolean(value && !value.includes('your-project') && !value.includes('placeholder'));
}

export default async function AdminSettingsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const name = user?.user_metadata?.full_name ?? user?.email ?? 'Admin';
  const role = user?.user_metadata?.role ?? 'admin';

  const ENV_CHECKS = [
    { label: 'Supabase URL', ok: isConfigured(process.env.NEXT_PUBLIC_SUPABASE_URL) },
    { label: 'Supabase Anon Key', ok: isConfigured(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) },
    { label: 'Supabase Service Role Key', ok: isConfigured(process.env.SUPABASE_SERVICE_ROLE_KEY) },
    { label: 'Database URL', ok: isConfigured(process.env.DATABASE_URL) },
    { label: 'Stripe Secret Key', ok: isConfigured(process.env.STRIPE_SECRET_KEY) },
    { label: 'Stripe Webhook Secret', ok: isConfigured(process.env.STRIPE_WEBHOOK_SECRET) },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Your account and store configuration</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Account */}
        <Card>
          <CardHeader><CardTitle className="text-base font-semibold">Account</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <Badge className="ml-auto bg-primary/10 text-primary text-[10px] capitalize">
                {String(role).replace('_', ' ')}
              </Badge>
            </div>
            <div className="pt-2 border-t border-border">
              <SignOutButton />
            </div>
          </CardContent>
        </Card>

        {/* Environment */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Environment</CardTitle>
            <p className="text-sm text-muted-foreground">Integration configuration status for this deployment</p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {ENV_CHECKS.map((check) => (
                <li key={check.label} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{check.label}</span>
                  {check.ok ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 text-xs font-medium">
                      <CheckCircle2 className="w-4 h-4" /> Configured
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-red-600 text-xs font-medium">
                      <XCircle className="w-4 h-4" /> Missing
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">Quick Links</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {[
            { label: 'View Storefront', href: '/' },
            { label: 'Supabase Dashboard', href: 'https://supabase.com/dashboard' },
            { label: 'Stripe Dashboard', href: 'https://dashboard.stripe.com' },
            { label: 'Vercel Dashboard', href: 'https://vercel.com/dashboard' },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              {link.label}
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
            </a>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
