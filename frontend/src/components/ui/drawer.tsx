'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  side?: 'left' | 'right' | 'bottom';
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const SIZE_MAP = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-3xl',
};

export function Drawer({
  isOpen,
  onClose,
  side = 'right',
  title,
  description,
  children,
  footer,
  size = 'md',
  className,
}: DrawerProps) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity animate-in fade-in-0 duration-200"
      />

      <div
        className={cn(
          'fixed inset-y-0 z-50 flex',
          side === 'right' && 'right-0 justify-end',
          side === 'left' && 'left-0 justify-start',
          side === 'bottom' && 'bottom-0 inset-x-0 top-auto h-auto max-h-[85vh]'
        )}
      >
        <div
          className={cn(
            'w-screen bg-[#0B0F19] border-white/10 shadow-2xl flex flex-col',
            side === 'right' && cn('border-l h-full animate-in slide-in-from-right duration-250', SIZE_MAP[size]),
            side === 'left' && cn('border-r h-full animate-in slide-in-from-left duration-250', SIZE_MAP[size]),
            side === 'bottom' && 'border-t rounded-t-3xl animate-in slide-in-from-bottom duration-250 w-full',
            className
          )}
        >
          {/* Header */}
          {(title || description) && (
            <div className="flex items-start justify-between p-6 border-b border-white/[0.08] bg-slate-950/40">
              <div>
                {title && (
                  <h3 className="font-heading font-bold text-lg text-white leading-tight">
                    {title}
                  </h3>
                )}
                {description && (
                  <p className="text-xs text-slate-400 mt-1 font-normal leading-relaxed">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors -mr-2 -mt-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
                <span className="sr-only">Close drawer</span>
              </button>
            </div>
          )}

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="p-4 sm:p-6 border-t border-white/[0.08] bg-slate-950/60 flex items-center justify-end gap-3">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
