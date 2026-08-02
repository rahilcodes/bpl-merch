import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const ADMIN_ROLES = ['admin', 'super_admin'];

/** Returns the authenticated admin user, or null if not signed in / not an admin. */
export async function getAdminUser(): Promise<User | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    if (!ADMIN_ROLES.includes(user.user_metadata?.role)) return null;
    return user;
  } catch {
    return null;
  }
}

/**
 * Guard for admin API routes. Returns a 401 response if the requester is not
 * an admin, otherwise null (continue handling the request).
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const user = await getAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
