import type { Metadata } from 'next';
import Link from 'next/link';
import { FileSpreadsheet, Factory } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllExportLogs } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'CSV Exports' };
export const dynamic = 'force-dynamic';

const TYPE_LABELS: Record<string, string> = {
  batch_orders: 'Batch Orders',
  all_orders: 'All Orders',
  production_manifest: 'Production Manifest',
};

export default async function AdminExportsPage() {
  const logs = await getAllExportLogs();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CSV Exports</h1>
          <p className="text-muted-foreground text-sm mt-1">
            History of production CSV exports. Generate new exports from a batch page.
          </p>
        </div>
        <Button variant="outline" className="gap-2" asChild>
          <Link href="/admin/batches"><Factory className="w-4 h-4" />Go to Batches</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Export History ({logs.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {logs.length === 0 ? (
            <div className="text-center py-16">
              <FileSpreadsheet className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold text-foreground">No exports yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Open a production batch and click &quot;CSV&quot; to generate your first export.
              </p>
              <Button className="mt-4" variant="outline" asChild>
                <Link href="/admin/batches">View Batches</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Rows</TableHead>
                  <TableHead className="text-right">Exported</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs">{log.fileName}</TableCell>
                    <TableCell className="text-sm">
                      {log.batchId ? (
                        <Link href={`/admin/batches/${log.batchId}`} className="text-primary hover:underline">
                          {log.batchName ?? 'View batch'}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-muted text-muted-foreground text-[10px]">
                        {TYPE_LABELS[log.exportType] ?? log.exportType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm">{log.rowCount.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                    </TableCell>
                    <TableCell className="text-right">
                      {log.batchId ? (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`/api/exports/csv?batchId=${log.batchId}`} download>Re-export</a>
                        </Button>
                      ) : null}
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
