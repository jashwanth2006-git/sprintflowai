'use client';

import * as React from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { SearchBar } from '@/components/ui/search-bar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface FilterItem {
  id: string;
  label: string;
  active: boolean;
}

export interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchPlaceholder?: string;
  filters?: FilterItem[];
  onToggleFilter?: (id: string) => void;
  onResetFilters?: () => void;
  activeCount?: number;
  rightAction?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Filter records...',
  filters = [],
  onToggleFilter,
  onResetFilters,
  activeCount = 0,
  rightAction,
  children,
  className,
}: FilterBarProps) {
  const hasActiveFilters = activeCount > 0 || searchQuery.length > 0;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
          />
        </div>

        <div className="flex items-center gap-2">
          {children}

          {hasActiveFilters && onResetFilters && (
            <Button
              variant="ghost"
              size="xs"
              onClick={onResetFilters}
              className="text-slate-400 hover:text-white gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </Button>
          )}

          {rightAction}
        </div>
      </div>

      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono mr-1">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </div>

          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onToggleFilter && onToggleFilter(f.id)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer',
                f.active
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:border-white/10 hover:text-white'
              )}
            >
              <span>{f.label}</span>
              {f.active && <X className="w-3 h-3 opacity-60 hover:opacity-100" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
