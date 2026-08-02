import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Download, ShoppingCart, Package, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getBatchById, getOrdersByBatch } from '@/lib/db/queries';
import { BatchStatusSelect } from './batch-status-select';

export const metadata: Metadata = { title: 'Batch Detail' };
export const dynamic = 'force-dynamic';

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  in_production: 'bg-blue-100 text-blue-700',
  shipped: 'bg-teal-100 text-teal-700',
  delivered: 'bg-emerald-200 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  refunded: 'bg-muted text-muted-foreground',
};

function fmt(date: Date | null) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function BatchDetailPage({ params }: Props) {
  const { id } = await params;
  const [batch, orders] = await Promise.all([getBatchById(id), getOrdersByBatch(id)]);
  if (!batch) notFound();

  const orderRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/batches"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{batch.name}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {batch.teamName ?? 'All Teams'}{batch.productName ? ` · ${batch.productName}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <BatchStatusSelect batchId={batch.id} status={batch.status} />
          <Button variant="outline" className="gap-2" asChild>
            <a href={`/api/exports/csv?batchId=${batch.id}`} download>
              <Download className="w-4 h-4" />Export CSV
            </a>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{orders.length}</p><p className="text-xs text-muted-foreground">Orders</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center"><Package className="w-5 h-5 text-violet-600" /></div><div><p className="text-2xl font-bold">{batch.totalUnits.toLocaleString()}</p><p className="text-xs text-muted-foreground">Units</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">${orderRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p><p className="text-xs text-muted-foreground">Revenue</p></div></CardContent></Card>
      </div>

      {/* Timeline + notes */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base font-semibold">Timeline</CardTitle></CardHeader>
          <CardContent>
            <dl className="space-y-2.5 text-sm">
              {[
                ['Opened', fmt(batch.openDate)],
                ['Closes', fmt(batch.closeDate)],
                ['Est. Production', fmt(batch.estimatedProductionDate)],
                ['Est. Ship', fmt(batch.estimatedShipDate)],
                ['Actual Ship', fmt(batch.actualShipDate)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base font-semibold">Notes</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">General</p>
              <p className="text-foreground">{batch.notes || <span className="text-muted-foreground italic">No notes</span>}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Production</p>
              <p className="text-foreground">{batch.productionNotes || <span className="text-muted-foreground italic">No production notes</span>}</p>
            </div>
            {batch.description && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Description</p>
                <p className="text-foreground">{batch.description}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Orders */}
      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">Orders in this Batch ({orders.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingCart className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold text-foreground">No orders yet</p>
              <p className="text-sm text-muted-foreground mt-1">Orders assigned to this batch will appear here.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs text-primary font-semibold">{order.orderNumber}</TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] capitalize ${ORDER_STATUS_COLORS[order.status] ?? 'bg-muted'}`}>
                        {order.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-sm">${parseFloat(order.total).toFixed(2)}</TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">{fmt(order.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
