import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { preorderBatches } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth/admin';

interface RouteParams {
  params: Promise<{ id: string }>;
}

const BATCH_STATUSES = ['open', 'closed', 'in_production', 'completed', 'shipped'] as const;
type BatchStatus = (typeof BATCH_STATUSES)[number];

export async function PATCH(request: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const body = await request.json();
    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (body.status !== undefined) {
      if (!BATCH_STATUSES.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid batch status' }, { status: 400 });
      }
      updates.status = body.status as BatchStatus;
      if (body.status === 'shipped') updates.actualShipDate = new Date();
    }
    if (typeof body.notes === 'string') updates.notes = body.notes || null;
    if (typeof body.productionNotes === 'string') updates.productionNotes = body.productionNotes || null;

    const [batch] = await db.update(preorderBatches).set(updates).where(eq(preorderBatches.id, id)).returning();
    if (!batch) return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    return NextResponse.json({ batch });
  } catch (error) {
    console.error('Batch update error:', error);
    return NextResponse.json({ error: 'Failed to update batch' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const [deleted] = await db.delete(preorderBatches).where(eq(preorderBatches.id, id)).returning({ id: preorderBatches.id });
    if (!deleted) return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Batch delete error:', error);
    return NextResponse.json({ error: 'Failed to delete batch' }, { status: 500 });
  }
}
