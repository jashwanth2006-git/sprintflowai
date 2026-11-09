'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface TabsContextValue {
  value: string;
  onValueChange: (val: string) => void;
  variant: 'pill' | 'underline' | 'glass';
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export interface TabsProps {
  value: string;
  onValueChange: (val: string) => void;
  variant?: 'pill' | 'underline' | 'glass';
  className?: string;
  children: React.ReactNode;
}

export function Tabs({
  value,
  onValueChange,
  variant = 'pill',
  className,
  children,
}: TabsProps) {
  return (
    <TabsContext.Provider value={{ value, onValueChange, variant }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(TabsContext);
  const variant = ctx?.variant || 'pill';

  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center gap-1',
        variant === 'pill' &&
          'p-1 rounded-xl bg-slate-900/80 border border-white/10 glass-panel',
        variant === 'underline' && 'border-b border-white/10 w-full gap-4',
        variant === 'glass' &&
          'p-1 rounded-2xl glass-panel border border-white/10',
        className
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
  icon: Icon,
  badge,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: React.ReactNode;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error('TabsTrigger must be used inside Tabs');

  const isActive = ctx.value === value;
  const variant = ctx.variant;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'inline-flex items-center gap-2 font-medium text-xs transition-all duration-200 cursor-pointer select-none',
        variant === 'pill' && [
          'px-3.5 py-1.5 rounded-lg',
          isActive
            ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-950 font-semibold'
            : 'text-slate-400 hover:text-white hover:bg-white/[0.04]',
        ],
        variant === 'underline' && [
          'pb-3 pt-1 border-b-2',
          isActive
            ? 'border-indigo-400 text-white font-semibold'
            : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700',
        ],
        variant === 'glass' && [
          'px-4 py-2 rounded-xl',
          isActive
            ? 'bg-white/10 text-white border border-white/15 shadow-sm font-semibold'
            : 'text-slate-400 hover:text-white hover:bg-white/[0.04]',
        ],
        className
      )}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{children}</span>
      {badge && <span className="ml-1">{badge}</span>}
    </button>
  );
}

export function TabsContent({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error('TabsContent must be used inside Tabs');

  if (ctx.value !== value) return null;

  return (
    <div
      role="tabpanel"
      className={cn('mt-4 animate-in fade-in-50 duration-200', className)}
    >
      {children}
    </div>
  );
}
