import type { Metadata } from 'next';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingCart,
  Package,
  Users,
  ArrowUpRight,
  Factory,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getDashboardMetrics, getRecentOrders, getActiveBatches } from '@/lib/db/queries';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-muted text-muted-foreground',
  in_production: 'bg-blue-100 text-blue-700',
  completed: 'bg-violet-100 text-violet-700',
  shipped: 'bg-teal-100 text-teal-700',
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
};

function formatCurrency(val: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
}

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default async function AdminDashboardPage() {
  const [metrics, recentOrders, activeBatches] = await Promise.all([
    getDashboardMetrics(),
    getRecentOrders(5),
    getActiveBatches(3),
  ]);

  const METRICS = [
    {
      title: 'Total Revenue',
      value: formatCurrency(metrics.totalRevenue),
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
    {
      title: 'Total Orders',
      value: metrics.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Pre-Orders',
      value: metrics.preOrders.toLocaleString(),
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/5',
    },
    {
      title: 'Customers',
      value: metrics.customers.toLocaleString(),
      icon: Users,
      color: 'text-violet-600',
      bgColor: 'bg-violet-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back. Here&apos;s what&apos;s happening with BPL Shop today.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {METRICS.map((metric) => (
          <Card key={metric.title} className="border-border">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl ${metric.bgColor} flex items-center justify-center`}>
                  <metric.icon className={`w-5 h-5 ${metric.color}`} />
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <p className="text-2xl font-bold text-foreground">{metric.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{metric.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Two-column layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Batches */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="flex items-center gap-2">
                <Factory className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-base font-semibold">Active Production Batches</CardTitle>
              </div>
              <Link href="/admin/batches" className="text-xs text-primary hover:underline font-medium">
                View All
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeBatches.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No active batches yet.</p>
              ) : (
                activeBatches.map((batch) => (
                  <div key={batch.id} className="p-4 rounded-xl border border-border bg-muted/20">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-medium text-sm text-foreground">{batch.name}</p>
                        {batch.closeDate && (
                          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Closes: {new Date(batch.closeDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                      <Badge className={`text-[10px] font-semibold capitalize ${STATUS_COLORS[batch.status] ?? 'bg-muted text-muted-foreground'}`}>
                        {batch.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{batch.totalOrders.toLocaleString()} orders</span>
                        <span className="font-semibold text-foreground">{formatCurrency(parseFloat(batch.totalRevenue))}</span>
                      </div>
                      <Progress value={Math.min(batch.totalOrders, 100)} className="h-1.5" />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
              </div>
              <Link href="/admin/orders" className="text-xs text-primary hover:underline font-medium">
                View All
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No orders yet.</p>
              ) : (
                recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center gap-3 py-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground font-mono">{order.orderNumber}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-foreground">{formatCurrency(parseFloat(order.total))}</p>
                      <div className="flex items-center justify-end gap-1 mt-0.5">
                        <Badge className={`text-[10px] ${STATUS_COLORS[order.status] ?? 'bg-muted text-muted-foreground'}`}>
                          {order.status}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{timeAgo(new Date(order.createdAt))}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
