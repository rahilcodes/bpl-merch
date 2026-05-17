import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllCollections } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Collections' };
export const dynamic = 'force-dynamic';

export default async function AdminCollectionsPage() {
  const collections = await getAllCollections();
  const activeCount = collections.filter((c) => c.isActive).length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Collections</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage product collections</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/collections/new"><Plus className="w-4 h-4" />New Collection</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Layers className="w-5 h-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{collections.length}</p><p className="text-xs text-muted-foreground">Total</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><Layers className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{activeCount}</p><p className="text-xs text-muted-foreground">Active</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">All Collections ({collections.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {collections.length === 0 ? (
            <div className="text-center py-16">
              <Layers className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold">No collections yet</p>
              <Button className="mt-4" asChild><Link href="/admin/collections/new"><Plus className="w-4 h-4 mr-2" />New Collection</Link></Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {collections.map((col) => (
                  <TableRow key={col.id}>
                    <TableCell className="font-medium text-sm">{col.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{col.slug}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{col.teamName ?? '—'}</TableCell>
                    <TableCell>
                      {col.isFeatured ? <Badge className="bg-amber-100 text-amber-700 text-[10px]">Featured</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${col.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                        {col.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(col.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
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
