'use client';

import * as React from 'react';
import { Loader2, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LoadingStateProps {
  message?: string;
  subMessage?: string;
  variant?: 'spinner' | 'agent';
  className?: string;
}

export function LoadingState({
  message = 'Loading workspace data...',
  subMessage = 'Synchronizing real-time agent state...',
  variant = 'agent',
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        'glass-panel rounded-3xl p-8 sm:p-12 text-center max-w-md mx-auto border border-white/10 flex flex-col items-center justify-center my-6',
        className
      )}
    >
      <div className="relative mb-5">
        {variant === 'agent' ? (
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-cyan-400 shadow-xl shadow-indigo-950">
            <Bot className="w-7 h-7 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full animate-ping" />
          </div>
        ) : (
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
        )}
      </div>

      <h4 className="font-heading font-bold text-base text-white">{message}</h4>
      {subMessage && (
        <p className="text-xs text-slate-400 mt-1.5 font-normal leading-relaxed">
          {subMessage}
        </p>
      )}
    </div>
  );
}
