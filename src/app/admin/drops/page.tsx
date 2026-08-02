import type { Metadata } from 'next';
import Link from 'next/link';
import { Zap, Clock, CheckCircle2, Ban, ArrowRight, PlusCircle, Users, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAllDrops } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Drops' };
export const dynamic = 'force-dynamic';

const STATUS_STYLE: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700 border-blue-200',
  live:      'bg-emerald-100 text-emerald-700 border-emerald-200',
  sold_out:  'bg-red-100 text-red-700 border-red-200',
  ended:     'bg-muted text-muted-foreground border-border',
};

const STATUS_LABEL: Record<string, string> = {
  scheduled: 'Scheduled',
  live:      'Live',
  sold_out:  'Sold Out',
  ended:     'Ended',
};

export default async function AdminDropsPage() {
  const allDrops = await getAllDrops();

  const stats = {
    live:      allDrops.filter(d => d.computedStatus === 'live').length,
    upcoming:  allDrops.filter(d => d.computedStatus === 'scheduled').length,
    soldOut:   allDrops.filter(d => d.computedStatus === 'sold_out').length,
    ended:     allDrops.filter(d => d.computedStatus === 'ended').length,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Drops</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage limited-time exclusive drop releases</p>
        </div>
        <Button className="gap-2" disabled title="Drop creation UI coming soon">
          <PlusCircle className="w-4 h-4" /> Create Drop
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Live Now',  value: stats.live,     Icon: Zap,          color: 'text-emerald-600' },
          { label: 'Upcoming',  value: stats.upcoming, Icon: Clock,        color: 'text-blue-600' },
          { label: 'Sold Out',  value: stats.soldOut,  Icon: Users,        color: 'text-amber-600' },
          { label: 'Ended',     value: stats.ended,    Icon: CheckCircle2, color: 'text-muted-foreground' },
        ].map(({ label, value, Icon, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
            <Icon className={`w-8 h-8 ${color}`} />
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Drops table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="p-5 border-b border-border">
          <h2 className="font-semibold text-foreground">All Drops</h2>
        </div>

        {allDrops.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Ban className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium mb-1">No drops yet</p>
            <p className="text-sm">Create your first drop to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {['Drop Name', 'Status', 'Start Time', 'End Time', 'Inventory', 'Early Access', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allDrops.map(drop => {
                  const remaining = drop.maxInventory !== null
                    ? drop.maxInventory - drop.reservedInventory
                    : null;
                  const pct = drop.maxInventory
                    ? Math.round((drop.reservedInventory / drop.maxInventory) * 100)
                    : null;

                  return (
                    <tr key={drop.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">{drop.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{drop.slug}</p>
                      </td>

                      <td className="px-5 py-4">
                        <Badge className={`border text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLE[drop.computedStatus]}`}>
                          {drop.computedStatus === 'live' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5" />}
                          {STATUS_LABEL[drop.computedStatus]}
                        </Badge>
                      </td>

                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">
                        {new Date(drop.startTime).toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' })}
                      </td>

                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">
                        {drop.endTime
                          ? new Date(drop.endTime).toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' })
                          : <span className="text-xs italic">No end</span>
                        }
                      </td>

                      <td className="px-5 py-4 min-w-[140px]">
                        {drop.maxInventory !== null ? (
                          <div>
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                              <span>{remaining} left</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${pct! >= 100 ? 'bg-red-500' : pct! > 80 ? 'bg-amber-400' : 'bg-primary'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Unlimited</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {drop.isMemberEarlyAccess ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 text-xs font-medium">
                            <Lock className="w-3 h-3" /> {drop.memberEarlyAccessHours}h early
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Public</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
                          <Link href={`/drops/${drop.slug}`} target="_blank">
                            View <ArrowRight className="w-3 h-3" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
