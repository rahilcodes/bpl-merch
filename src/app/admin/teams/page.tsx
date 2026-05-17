import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Users, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllTeams } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Teams' };
export const dynamic = 'force-dynamic';

export default async function AdminTeamsPage() {
  const teams = await getAllTeams();
  const activeCount = teams.filter((t) => t.isActive).length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Teams</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage BPL teams</p>
        </div>
        <Button className="gap-2" asChild>
          <Link href="/admin/teams/new"><Plus className="w-4 h-4" />Add Team</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Users className="w-5 h-5 text-blue-600" /></div><div><p className="text-2xl font-bold">{teams.length}</p><p className="text-xs text-muted-foreground">Total Teams</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><Users className="w-5 h-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{activeCount}</p><p className="text-xs text-muted-foreground">Active</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base font-semibold">All Teams ({teams.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {teams.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-semibold">No teams yet</p>
              <Button className="mt-4" asChild><Link href="/admin/teams/new"><Plus className="w-4 h-4 mr-2" />Add Team</Link></Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Abbr.</TableHead>
                  <TableHead>Colors</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map((team) => (
                  <TableRow key={team.id}>
                    <TableCell className="font-medium text-sm">{team.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{team.city ?? '—'}</TableCell>
                    <TableCell className="font-mono text-xs">{team.abbreviation ?? '—'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {team.primaryColor && <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: team.primaryColor }} />}
                        {team.secondaryColor && <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: team.secondaryColor }} />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${team.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                        {team.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild><Link href={`/admin/teams/${team.id}/edit`}><Edit className="w-3.5 h-3.5" /></Link></Button>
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
