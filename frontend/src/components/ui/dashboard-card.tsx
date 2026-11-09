'use client';

import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';

export interface DashboardCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  iconColor?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
  glow?: 'none' | 'indigo' | 'cyan' | 'purple' | 'emerald';
  noPadding?: boolean;
}

export function DashboardCard({
  title,
  subtitle,
  icon: Icon,
  iconColor = 'text-indigo-400',
  badge,
  action,
  footer,
  glow = 'none',
  noPadding = false,
  className,
  children,
  ...props
}: DashboardCardProps) {
  return (
    <GlassCard
      glow={glow}
      padding="none"
      className={cn('flex flex-col justify-between border-white/10', className)}
      {...props}
    >
      {(title || action || badge || Icon) && (
        <div className="flex items-center justify-between gap-4 p-5 sm:p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                <Icon className={cn('w-4 h-4', iconColor)} />
              </div>
            )}
            <div>
              {title && (
                <h3 className="font-heading font-bold text-base sm:text-lg text-white leading-tight">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-400 mt-0.5 leading-snug font-normal">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {badge}
            {action}
          </div>
        </div>
      )}

      <div className={cn('flex-1', !noPadding && 'p-5 sm:p-6')}>{children}</div>

      {footer && (
        <div className="px-5 sm:px-6 py-3.5 border-t border-white/[0.06] bg-slate-950/30 flex items-center justify-between text-xs text-slate-400">
          {footer}
        </div>
      )}
    </GlassCard>
  );
}
