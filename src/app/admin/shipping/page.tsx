import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllShippingRules } from '@/lib/db/queries';
import { ToggleActiveButton, DeleteButton } from '@/components/admin/row-actions';

export const metadata: Metadata = { title: 'Shipping Rules' };
export const dynamic = 'force-dynamic';

export default async function AdminShippingPage() {
  const rules = await getAllShippingRules();
  const activeCount = rules.filter((r) => r.isActive).length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Shipping Rules</h1>
          <p className="text-muted-foreground text-sm mt-1">Configure shipping methods and rates shown at checkout</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/shipping/new"><Plus className="w-4 h-4" />New Rule</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Truck className="w-5 h-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{rules.length}</p><p className="text-xs text-muted-foreground">Total Rules</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><Truck className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{activeCount}</p><p className="text-xs text-muted-foreground">Active</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">All Rules ({rules.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {rules.length === 0 ? (
            <div className="text-center py-16">
              <Truck className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold">No shipping rules yet</p>
              <p className="text-sm text-muted-foreground mt-1">Customers can&apos;t check out until at least one active rule exists.</p>
              <Button className="mt-4" asChild><Link href="/admin/shipping/new"><Plus className="w-4 h-4 mr-2" />New Rule</Link></Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rule</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Free Over</TableHead>
                  <TableHead>Est. Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>
                      <p className="font-medium text-sm">{rule.name}</p>
                      {rule.description && <p className="text-xs text-muted-foreground">{rule.description}</p>}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {rule.isFreeShipping || parseFloat(rule.price) === 0 ? (
                        <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Free</Badge>
                      ) : (
                        `$${parseFloat(rule.price).toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {rule.freeShippingThreshold ? `$${parseFloat(rule.freeShippingThreshold).toFixed(0)}` : '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{rule.estimatedDays ?? '—'}</TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${rule.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <ToggleActiveButton endpoint={`/api/admin/shipping/${rule.id}`} isActive={rule.isActive} />
                        <DeleteButton endpoint={`/api/admin/shipping/${rule.id}`} label={rule.name} />
                      </div>
                    </TableCell>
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
