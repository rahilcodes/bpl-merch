import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllBanners } from '@/lib/db/queries';
import { ToggleActiveButton, DeleteButton } from '@/components/admin/row-actions';

export const metadata: Metadata = { title: 'Banners' };
export const dynamic = 'force-dynamic';

const POSITION_LABELS: Record<string, string> = {
  hero: 'Hero',
  announcement: 'Announcement',
  mid_page: 'Mid Page',
  promotional: 'Promotional',
};

function fmt(date: Date | null) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default async function AdminBannersPage() {
  const banners = await getAllBanners();
  const activeCount = banners.filter((b) => b.isActive).length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Banners</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage storefront hero and promotional banners</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/banners/new"><Plus className="w-4 h-4" />New Banner</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><ImageIcon className="w-5 h-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{banners.length}</p><p className="text-xs text-muted-foreground">Total Banners</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><ImageIcon className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{activeCount}</p><p className="text-xs text-muted-foreground">Active</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">All Banners ({banners.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {banners.length === 0 ? (
            <div className="text-center py-16">
              <ImageIcon className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold">No banners yet</p>
              <p className="text-sm text-muted-foreground mt-1">Create a banner to feature on the storefront.</p>
              <Button className="mt-4" asChild><Link href="/admin/banners/new"><Plus className="w-4 h-4 mr-2" />New Banner</Link></Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Banner</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banners.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      <p className="font-medium text-sm">{banner.title}</p>
                      {banner.subtitle && <p className="text-xs text-muted-foreground">{banner.subtitle}</p>}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-muted text-muted-foreground text-[10px]">
                        {POSITION_LABELS[banner.position] ?? banner.position}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {fmt(banner.startsAt)} → {fmt(banner.endsAt)}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${banner.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                        {banner.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <ToggleActiveButton endpoint={`/api/admin/banners/${banner.id}`} isActive={banner.isActive} />
                        <DeleteButton endpoint={`/api/admin/banners/${banner.id}`} label={banner.title} />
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
