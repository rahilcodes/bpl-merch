import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Package, Eye, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { getAllProducts } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Products' };
export const dynamic = 'force-dynamic';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  active: 'bg-emerald-100 text-emerald-700',
  preorder: 'bg-blue-100 text-blue-700',
  sold_out: 'bg-red-100 text-red-700',
  archived: 'bg-amber-100 text-amber-700',
};

export default async function AdminProductsPage() {
  const products = await getAllProducts();

  const activeCount = products.filter((p) => p.status === 'active').length;
  const preorderCount = products.filter((p) => p.isPreorder).length;
  const draftCount = products.filter((p) => p.status === 'draft').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your product catalog</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/products/new">
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active', value: activeCount, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pre-Order', value: preorderCount, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Draft', value: draftCount, color: 'text-muted-foreground', bg: 'bg-muted' },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <Package className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">All Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {products.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold text-foreground">No products yet</p>
              <p className="text-sm text-muted-foreground mt-1">Add your first product to get started.</p>
              <Button className="mt-4" asChild>
                <Link href="/admin/products/new"><Plus className="w-4 h-4 mr-2" />Add Product</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Sold</TableHead>
                  <TableHead>Preorder</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm text-foreground">{product.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{product.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {product.teamName ?? '—'}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] font-semibold capitalize ${STATUS_COLORS[product.status] ?? 'bg-muted'}`}>
                        {product.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      ${parseFloat(product.basePrice).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {product.totalSold.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {product.isPreorder ? (
                        <Badge className="bg-blue-100 text-blue-700 text-[10px]">Yes</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/products/${product.slug}`} target="_blank">
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/admin/products/${product.id}/edit`}>
                            <Edit className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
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
