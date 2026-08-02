import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, Package, ShoppingCart, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllProducts, getAllOrders, getAllCustomers } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Search' };
export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function AdminSearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = q?.trim() ?? '';

  if (!query) {
    return (
      <div className="text-center py-24">
        <Search className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
        <p className="font-semibold text-foreground">Search the admin</p>
        <p className="text-sm text-muted-foreground mt-1">
          Use the search bar above to find orders, products, and customers.
        </p>
      </div>
    );
  }

  const [products, orders, customers] = await Promise.all([
    getAllProducts(query),
    getAllOrders(query),
    getAllCustomers(query),
  ]);

  const total = products.length + orders.length + customers.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Search Results</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {total} result{total === 1 ? '' : 's'} for &quot;{query}&quot;
        </p>
      </div>

      {/* Products */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 pb-4">
          <Package className="w-4 h-4 text-muted-foreground" />
          <CardTitle className="text-base font-semibold">Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {products.length === 0 ? (
            <p className="text-sm text-muted-foreground px-6 pb-6">No matching products.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link href={`/admin/products/${p.id}/edit`} className="font-medium text-sm text-primary hover:underline">
                        {p.name}
                      </Link>
                      <p className="text-xs text-muted-foreground font-mono">{p.slug}</p>
                    </TableCell>
                    <TableCell><Badge className="bg-muted text-muted-foreground text-[10px] capitalize">{p.status}</Badge></TableCell>
                    <TableCell className="text-right text-sm font-medium">${parseFloat(p.basePrice).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 pb-4">
          <ShoppingCart className="w-4 h-4 text-muted-foreground" />
          <CardTitle className="text-base font-semibold">Orders ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground px-6 pb-6">No matching orders.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs text-primary font-semibold">{o.orderNumber}</TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{o.customerName}</p>
                      <p className="text-xs text-muted-foreground">{o.customerEmail}</p>
                    </TableCell>
                    <TableCell><Badge className="bg-muted text-muted-foreground text-[10px] capitalize">{o.status.replace('_', ' ')}</Badge></TableCell>
                    <TableCell className="text-right text-sm font-semibold">${parseFloat(o.total).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Customers */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 pb-4">
          <Users className="w-4 h-4 text-muted-foreground" />
          <CardTitle className="text-base font-semibold">Customers ({customers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {customers.length === 0 ? (
            <p className="text-sm text-muted-foreground px-6 pb-6">No matching customers.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <p className="text-sm font-medium">{c.fullName ?? '—'}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${c.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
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
