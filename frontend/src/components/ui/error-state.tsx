'use client';

import * as React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Failed to load content',
  message = 'An unexpected error occurred while communicating with the agentic mesh. Please try again.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'glass-panel rounded-3xl p-8 sm:p-12 text-center max-w-md mx-auto border border-rose-500/20 bg-rose-950/10 flex flex-col items-center justify-center my-6',
        className
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-5 shadow-xl shadow-rose-950/40">
        <AlertTriangle className="w-7 h-7" />
      </div>

      <h4 className="font-heading font-bold text-base sm:text-lg text-white">
        {title}
      </h4>
      <p className="text-xs text-slate-400 mt-2 font-normal leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-6 gap-2 border-white/10 hover:border-white/20 text-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </Button>
      )}
    </div>
  );
}
