'use client';

import * as React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  onClear?: () => void;
  showShortcut?: boolean;
  shortcutKey?: string;
  className?: string;
  inputClassName?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  showShortcut = true,
  shortcutKey = '⌘K',
  className,
  inputClassName,
}: SearchBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClear = () => {
    onChange('');
    if (onClear) onClear();
    inputRef.current?.focus();
  };

  return (
    <div className={cn('relative flex items-center w-full', className)}>
      <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full h-9 pl-9 pr-14 rounded-xl text-xs font-normal',
          'bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500',
          'transition-all duration-200 outline-none',
          'focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-[#0B0F19]',
          inputClassName
        )}
      />

      <div className="absolute right-2.5 flex items-center gap-1.5">
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 rounded-md text-slate-500 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span className="sr-only">Clear search</span>
          </button>
        ) : showShortcut ? (
          <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono text-slate-500 bg-slate-900 border border-white/10 px-1.5 py-0.5 rounded shadow-sm">
            {shortcutKey}
          </kbd>
        ) : null}
      </div>
    </div>
  );
}
