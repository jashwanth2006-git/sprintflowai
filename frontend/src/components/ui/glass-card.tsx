'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'none' | 'indigo' | 'cyan' | 'purple' | 'emerald';
  hoverEffect?: boolean;
  gradientBorder?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const GLOW_MAP = {
  none: '',
  indigo: 'shadow-lg shadow-indigo-950/50 hover:shadow-indigo-500/20',
  cyan: 'shadow-lg shadow-cyan-950/50 hover:shadow-cyan-500/20',
  purple: 'shadow-lg shadow-purple-950/50 hover:shadow-purple-500/20',
  emerald: 'shadow-lg shadow-emerald-950/50 hover:shadow-emerald-500/20',
};

const PADDING_MAP = {
  none: 'p-0',
  sm: 'p-3 sm:p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
  xl: 'p-8 sm:p-10',
};

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      className,
      glow = 'none',
      hoverEffect = false,
      gradientBorder = false,
      padding = 'md',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative rounded-2xl overflow-hidden',
          'bg-[rgba(30,41,59,0.6)] backdrop-blur-xl',
          'border border-white/[0.08]',
          'transition-all duration-300',
          gradientBorder &&
            'before:absolute before:inset-0 before:rounded-2xl before:p-[1px] before:bg-gradient-to-b before:from-white/20 before:via-white/5 before:to-transparent before:-z-10',
          hoverEffect &&
            'hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-[rgba(30,41,59,0.75)]',
          GLOW_MAP[glow],
          PADDING_MAP[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
