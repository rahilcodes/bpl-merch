import { NextResponse } from 'next/server';
import { updateDropStatuses } from '@/lib/db/queries';

// Called by Vercel Cron: every minute - add to vercel.json:
// { "crons": [{ "path": "/api/drops/cron/update-status", "schedule": "* * * * *" }] }
export async function GET(req: Request) {
  // Protect from public access
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await updateDropStatuses();
    return NextResponse.json({ ok: true, ran: new Date().toISOString() });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
