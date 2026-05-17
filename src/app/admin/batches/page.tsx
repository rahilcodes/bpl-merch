import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Factory, Download, Clock, Package, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllBatches } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Production Batches' };
export const dynamic = 'force-dynamic';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  open: { label: 'Open', color: 'bg-emerald-100 text-emerald-700' },
  closed: { label: 'Closed', color: 'bg-muted text-muted-foreground' },
  in_production: { label: 'In Production', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Completed', color: 'bg-violet-100 text-violet-700' },
  shipped: { label: 'Shipped', color: 'bg-teal-100 text-teal-700' },
};

function fmt(date: Date | null) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default async function BatchesPage() {
  const batches = await getAllBatches();

  const openCount = batches.filter((b) => b.status === 'open').length;
  const inProductionCount = batches.filter((b) => b.status === 'in_production').length;
  const totalRevenue = batches.reduce((sum, b) => sum + parseFloat(b.totalRevenue), 0);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Production Batches</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage pre-order windows and production runs</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/batches/new"><Plus className="w-4 h-4" />New Batch</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><Factory className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{openCount}</p><p className="text-xs text-muted-foreground">Open Batches</p></div></div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Package className="w-5 h-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{inProductionCount}</p><p className="text-xs text-muted-foreground">In Production</p></div></div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-primary" /></div><div><p className="text-2xl font-bold">${totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p><p className="text-xs text-muted-foreground">Total Revenue</p></div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">All Batches ({batches.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {batches.length === 0 ? (
            <div className="text-center py-16">
              <Factory className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold">No batches yet</p>
              <Button className="mt-4" asChild><Link href="/admin/batches/new"><Plus className="w-4 h-4 mr-2" />New Batch</Link></Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead className="hidden md:table-cell">Close Date</TableHead>
                  <TableHead className="hidden lg:table-cell">Est. Ship</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((batch) => {
                  const statusConfig = STATUS_CONFIG[batch.status] ?? STATUS_CONFIG['closed'];
                  return (
                    <TableRow key={batch.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{batch.name}</p>
                          <p className="text-xs text-muted-foreground">{batch.teamName ?? 'All Teams'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-[10px] font-semibold ${statusConfig.color}`}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{batch.totalOrders.toLocaleString()}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{fmt(batch.closeDate)}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{fmt(batch.estimatedShipDate)}</TableCell>
                      <TableCell className="text-right font-semibold text-sm">
                        ${parseFloat(batch.totalRevenue).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/admin/batches/${batch.id}`}>View</Link>
                          </Button>
                          <Button variant="outline" size="sm" className="gap-1.5" asChild>
                            <a href={`/api/exports/csv?batchId=${batch.id}`} download>
                              <Download className="w-3 h-3" />CSV
                            </a>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
