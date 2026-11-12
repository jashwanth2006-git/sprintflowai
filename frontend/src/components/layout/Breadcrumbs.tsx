'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const pathname = usePathname();

  const generatedItems = React.useMemo(() => {
    if (items) return items;
    const segments = pathname.split('/').filter(Boolean);
    return segments.map((seg, idx) => {
      const href = `/${segments.slice(0, idx + 1).join('/')}`;
      const formatted = seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      return {
        label: formatted,
        href: idx === segments.length - 1 ? undefined : href,
      };
    });
  }, [items, pathname]);

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center gap-1.5 text-xs text-slate-400 font-medium overflow-x-auto py-1', className)}
    >
      <Link
        href="/dashboard"
        prefetch={true}
        className="hover:text-white flex items-center gap-1 transition-colors text-slate-400 shrink-0"
      >
        <Home className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Workspace</span>
      </Link>

      {generatedItems.map((item, idx) => {
        const isLast = idx === generatedItems.length - 1;
        return (
          <div key={`${item.label}-${idx}`} className="flex items-center gap-1.5 shrink-0">
            <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
            {isLast || !item.href ? (
              <span className="text-white font-semibold">{item.label}</span>
            ) : (
              <Link href={item.href} prefetch={true} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
