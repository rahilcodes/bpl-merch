import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { orders, orderItems, preorderBatches, exportLogs, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

function generateCSV(rows: Record<string, string | number | null | undefined>[]): string {
  if (rows.length === 0) return '';

  const headers = Object.keys(rows[0]);
  const csvRows = [
    headers.map((h) => `"${h}"`).join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? '';
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ];
  return csvRows.join('\r\n');
}

async function generateBatchCSV(batchId: string) {
  const batchOrders = await db.query.orders.findMany({
    where: eq(orders.batchId, batchId),
    with: {
      items: true,
    },
  });

  const rows: Record<string, string | number | null>[] = [];

  for (const order of batchOrders) {
    for (const item of order.items) {
      rows.push({
        'Order Number': order.orderNumber,
        'Customer Name': order.customerName,
        'Customer Email': order.customerEmail,
        'Product Name': item.productName,
        'Variant SKU': item.variantSku ?? '',
        'Size': item.variantSize ?? '',
        'Color': item.variantColor ?? '',
        'Quantity': item.quantity,
        'Unit Price': Number(item.unitPrice).toFixed(2),
        'Total Price': Number(item.totalPrice).toFixed(2),
        'Order Status': order.status,
        'Payment Status': order.paymentStatus,
        'Order Date': order.createdAt.toISOString().split('T')[0],
        'Shipping Name': (order.shippingAddress as Record<string, string>)?.fullName ?? '',
        'Shipping Address 1': (order.shippingAddress as Record<string, string>)?.line1 ?? '',
        'Shipping Address 2': (order.shippingAddress as Record<string, string>)?.line2 ?? '',
        'Shipping City': (order.shippingAddress as Record<string, string>)?.city ?? '',
        'Shipping State': (order.shippingAddress as Record<string, string>)?.state ?? '',
        'Shipping Postal Code': (order.shippingAddress as Record<string, string>)?.postalCode ?? '',
        'Shipping Country': (order.shippingAddress as Record<string, string>)?.country ?? '',
      });
    }
  }

  // Sort by product name, then variant SKU for manufacturing efficiency
  rows.sort((a, b) => {
    const nameA = String(a['Product Name']);
    const nameB = String(b['Product Name']);
    if (nameA !== nameB) return nameA.localeCompare(nameB);
    const skuA = String(a['Variant SKU']);
    const skuB = String(b['Variant SKU']);
    return skuA.localeCompare(skuB);
  });

  return { csv: generateCSV(rows), rowCount: rows.length };
}

export async function GET(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !['admin', 'super_admin'].includes(user.user_metadata?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const batchId = searchParams.get('batchId');

  if (!batchId) {
    return NextResponse.json({ error: 'batchId is required' }, { status: 400 });
  }

  try {
    const { csv, rowCount } = await generateBatchCSV(batchId);

    // Get batch for filename
    const batch = await db.query.preorderBatches.findFirst({
      where: eq(preorderBatches.id, batchId),
    });

    const batchName = batch?.name ?? batchId;
    const date = new Date().toISOString().split('T')[0];
    const fileName = `bpl-batch-${batchName.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${date}.csv`;

    // Log the export (exportedBy references the local users table, not the Supabase auth id)
    const [localUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.supabaseId, user.id))
      .limit(1);

    await db.insert(exportLogs).values({
      batchId,
      exportedBy: localUser?.id ?? null,
      fileName,
      rowCount,
      exportType: 'batch_orders',
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (err) {
    console.error('CSV export error:', err);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
