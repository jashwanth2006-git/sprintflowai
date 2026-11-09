'use client';

import * as React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  description?: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  className?: string;
  badge?: string;
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  change,
  trend = 'neutral',
  description,
  icon: Icon,
  iconColor = 'text-indigo-400',
  iconBg = 'bg-indigo-500/10 border-indigo-500/30',
  className,
  badge,
  onClick,
}: StatCardProps) {
  return (
    <GlassCard
      hoverEffect={!!onClick}
      className={cn(
        'group flex flex-col justify-between',
        onClick && 'cursor-pointer hover:border-indigo-500/50',
        className
      )}
      onClick={onClick}
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase font-mono">
            {title}
          </span>
          <div className="flex items-center gap-2">
            {badge && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/10 bg-slate-900/60 text-slate-300">
                {badge}
              </span>
            )}
            {Icon && (
              <div
                className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110',
                  iconBg,
                  iconColor
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
            )}
          </div>
        </div>

        <div className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
          {value}
        </div>
      </div>

      {(change || description) && (
        <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
          {change && (
            <div
              className={cn(
                'flex items-center gap-1 font-medium font-mono',
                trend === 'up' && 'text-emerald-400',
                trend === 'down' && 'text-rose-400',
                trend === 'neutral' && 'text-slate-400'
              )}
            >
              {trend === 'up' && <TrendingUp className="w-3.5 h-3.5" />}
              {trend === 'down' && <TrendingDown className="w-3.5 h-3.5" />}
              {trend === 'neutral' && <Minus className="w-3.5 h-3.5" />}
              <span>{change}</span>
            </div>
          )}
          {description && (
            <span className="text-[11px] text-slate-400 truncate max-w-[180px]">
              {description}
            </span>
          )}
        </div>
      )}
    </GlassCard>
  );
}
