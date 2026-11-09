'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  totalItems?: number;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  totalItems,
  className,
}: PaginationProps) {
  if (totalPages <= 1 && !totalItems) return null;

  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('ellipsis');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('ellipsis');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-center justify-between gap-4 py-3 text-xs text-slate-400 font-mono',
        className
      )}
    >
      {totalItems !== undefined && pageSize !== undefined ? (
        <div>
          Showing{' '}
          <span className="text-white font-semibold">
            {Math.min((currentPage - 1) * pageSize + 1, totalItems)}
          </span>{' '}
          to{' '}
          <span className="text-white font-semibold">
            {Math.min(currentPage * pageSize, totalItems)}
          </span>{' '}
          of <span className="text-white font-semibold">{totalItems}</span> items
        </div>
      ) : (
        <div />
      )}

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon-xs"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="border-white/10 hover:border-white/20"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="sr-only">Previous page</span>
        </Button>

        {getPageNumbers().map((page, idx) => {
          if (page === 'ellipsis') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="w-7 h-7 flex items-center justify-center text-slate-600"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </span>
            );
          }

          const isCurrent = page === currentPage;
          return (
            <Button
              key={page}
              variant={isCurrent ? 'gradient' : 'ghost'}
              size="icon-xs"
              onClick={() => onPageChange(page)}
              className={cn(
                'text-xs font-semibold',
                !isCurrent && 'text-slate-400 hover:text-white'
              )}
            >
              {page}
            </Button>
          );
        })}

        <Button
          variant="outline"
          size="icon-xs"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="border-white/10 hover:border-white/20"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="sr-only">Next page</span>
        </Button>
      </div>
    </div>
  );
}
