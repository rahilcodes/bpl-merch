import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { preorderBatches, users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin, getAdminUser } from '@/lib/auth/admin';

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const { name, description, teamId, productId, closeDate, estimatedProductionDate, estimatedShipDate, notes } = body;

    if (!name) {
      return NextResponse.json({ error: 'Batch name is required' }, { status: 400 });
    }

    // Resolve the local users.id from the Supabase auth id (may not exist for seeded admins)
    const admin = await getAdminUser();
    let createdBy: string | null = null;
    if (admin) {
      const [localUser] = await db.select({ id: users.id }).from(users).where(eq(users.supabaseId, admin.id)).limit(1);
      createdBy = localUser?.id ?? null;
    }

    const [batch] = await db.insert(preorderBatches).values({
      name,
      description: description || null,
      status: 'open',
      teamId: teamId || null,
      productId: productId || null,
      closeDate: closeDate ? new Date(closeDate) : null,
      estimatedProductionDate: estimatedProductionDate ? new Date(estimatedProductionDate) : null,
      estimatedShipDate: estimatedShipDate ? new Date(estimatedShipDate) : null,
      notes: notes || null,
      createdBy,
    }).returning();

    return NextResponse.json({ batch }, { status: 201 });
  } catch (error) {
    console.error('Batch creation error:', error);
    return NextResponse.json({ error: 'Failed to create batch' }, { status: 500 });
  }
}
