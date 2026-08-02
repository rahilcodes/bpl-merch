import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllCoupons } from '@/lib/db/queries';
import { ToggleActiveButton, DeleteButton } from '@/components/admin/row-actions';

export const metadata: Metadata = { title: 'Coupons' };
export const dynamic = 'force-dynamic';

export default async function AdminCouponsPage() {
  const coupons = await getAllCoupons();
  const activeCount = coupons.filter((c) => c.isActive).length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Coupons</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage discount codes</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/coupons/new"><Plus className="w-4 h-4" />New Coupon</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Tag className="w-5 h-5 text-amber-600" /></div><div><p className="text-2xl font-bold">{coupons.length}</p><p className="text-xs text-muted-foreground">Total Coupons</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><Tag className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{activeCount}</p><p className="text-xs text-muted-foreground">Active</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">All Coupons ({coupons.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {coupons.length === 0 ? (
            <div className="text-center py-16">
              <Tag className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold">No coupons yet</p>
              <Button className="mt-4" asChild><Link href="/admin/coupons/new"><Plus className="w-4 h-4 mr-2" />New Coupon</Link></Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Used</TableHead>
                  <TableHead>Limit</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons.map((coupon) => (
                  <TableRow key={coupon.id}>
                    <TableCell className="font-mono text-sm font-semibold text-primary">{coupon.code}</TableCell>
                    <TableCell className="text-sm capitalize text-muted-foreground">{coupon.discountType}</TableCell>
                    <TableCell className="text-sm font-medium">
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `$${coupon.discountValue}`}
                    </TableCell>
                    <TableCell className="text-sm">{coupon.usedCount}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{coupon.usageLimit ?? '∞'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${coupon.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <ToggleActiveButton endpoint={`/api/admin/coupons/${coupon.id}`} isActive={coupon.isActive} />
                        <DeleteButton endpoint={`/api/admin/coupons/${coupon.id}`} label={coupon.code} />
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
