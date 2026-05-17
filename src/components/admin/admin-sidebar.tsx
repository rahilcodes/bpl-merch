'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Layers,
  FileSpreadsheet,
  Tag,
  Truck,
  ImageIcon,
  Settings,
  ChevronRight,
  Factory,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
      { href: '/admin/products', label: 'Products', icon: Package },
      { href: '/admin/drops', label: 'Drops', icon: Zap },
      { href: '/admin/collections', label: 'Collections', icon: Layers },
      { href: '/admin/teams', label: 'Teams', icon: Users },
    ],
  },
  {
    label: 'Production',
    items: [
      { href: '/admin/batches', label: 'Batches', icon: Factory },
      { href: '/admin/exports', label: 'CSV Exports', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { href: '/admin/coupons', label: 'Coupons', icon: Tag },
      { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
    ],
  },
  {
    label: 'Operations',
    items: [
      { href: '/admin/customers', label: 'Customers', icon: Users },
      { href: '/admin/shipping', label: 'Shipping Rules', icon: Truck },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <span className="font-display text-sidebar-primary-foreground text-base">B</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base tracking-widest text-sidebar-foreground">
              BPL
            </span>
            <span className="text-[8px] font-medium tracking-[0.25em] text-sidebar-foreground/40 uppercase">
              Admin
            </span>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <ScrollArea className="flex-1 py-4">
        <nav className="px-3 space-y-6">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-3 mb-2 text-[10px] font-semibold text-sidebar-foreground/40 uppercase tracking-widest">
                {section.label}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = 'exact' in item && item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group',
                          isActive
                            ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                            : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
                        )}
                      >
                        <item.icon className={cn('w-4 h-4 shrink-0', !isActive && 'opacity-70')} />
                        <span className="flex-1 truncate">{item.label}</span>
                        {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors rounded-lg hover:bg-sidebar-accent"
          target="_blank"
        >
          ↗ View Storefront
        </Link>
      </div>
    </aside>
  );
}
