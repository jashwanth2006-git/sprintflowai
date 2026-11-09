'use client';

import * as React from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
}

export interface SelectProps {
  value?: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  label?: string;
  error?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  disabled = false,
  className,
  triggerClassName,
  label,
  error,
}: SelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  return (
    <div className={cn('relative w-full space-y-1.5', className)} ref={containerRef}>
      {label && (
        <label className="block text-xs font-medium text-slate-300">
          {label}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          'w-full h-9 px-3.5 py-2 rounded-xl text-xs font-medium',
          'bg-slate-950/80 border border-white/10 text-white',
          'flex items-center justify-between gap-2',
          'transition-all duration-200 outline-none',
          'hover:border-white/20 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500',
          triggerClassName
        )}
      >
        <span className="flex items-center gap-2 truncate">
          {selectedOption?.icon && (
            <selectedOption.icon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          )}
          <span className={selectedOption ? 'text-white' : 'text-slate-500'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl bg-[#0F172A] border border-white/10 shadow-2xl backdrop-blur-2xl p-1 max-h-60 overflow-y-auto animate-in fade-in-0 zoom-in-95 duration-150">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-500 text-center">
              No options available
            </div>
          ) : (
            options.map((opt) => {
              const isSelected = opt.value === value;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-indigo-600/20 text-white font-semibold border border-indigo-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    {Icon && (
                      <Icon className={cn('w-3.5 h-3.5 shrink-0', isSelected ? 'text-indigo-400' : 'text-slate-400')} />
                    )}
                    <div>
                      <div className="truncate">{opt.label}</div>
                      {opt.description && (
                        <div className="text-[10px] text-slate-500 truncate font-normal">
                          {opt.description}
                        </div>
                      )}
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-2" />}
                </button>
              );
            })
          )}
        </div>
      )}

      {error && <p className="text-[11px] text-rose-400 mt-1">{error}</p>}
    </div>
  );
}
