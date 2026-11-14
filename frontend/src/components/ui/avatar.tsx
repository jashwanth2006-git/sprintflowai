'use client';

import * as React from 'react';
import Image from 'next/image';
import { Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'busy' | 'away' | 'agent';
  ring?: boolean;
}

const SIZE_MAP = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const STATUS_MAP = {
  online: 'bg-emerald-400',
  offline: 'bg-slate-500',
  busy: 'bg-rose-500',
  away: 'bg-amber-400',
  agent: 'bg-cyan-400',
};

const DOT_SIZE_MAP = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-3.5 h-3.5',
};

export function Avatar({
  src,
  alt = 'Avatar',
  fallback,
  size = 'md',
  status,
  ring = true,
  className,
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = React.useState(false);

  // Only display avatar if uploaded to bucket (NEVER fallback to /team/ folder)
  const resolvedSrc = React.useMemo(() => {
    if (
      src &&
      !src.includes('unsplash.com') &&
      !src.includes('/team/') &&
      src.trim() !== ''
    ) {
      return src;
    }
    return undefined;
  }, [src]);

  const getInitials = (text?: string) => {
    if (!text) return 'SF';
    const parts = text.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return text.slice(0, 2).toUpperCase();
  };

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 rounded-full select-none items-center justify-center font-heading font-bold text-white',
        SIZE_MAP[size],
        ring && 'ring-2 ring-white/10 shadow-sm',
        className
      )}
      {...props}
    >
      {resolvedSrc && !imageError ? (
        <div className="w-full h-full rounded-full overflow-hidden relative">
          <Image
            src={resolvedSrc}
            alt={alt}
            fill
            sizes="128px"
            unoptimized
            className="object-cover object-top"
            style={{
              imageRendering: 'auto',
              filter: 'contrast(1.02) saturate(1.02)',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'translateZ(0)',
            }}
            onError={() => setImageError(true)}
          />
        </div>
      ) : (
        <div className="w-full h-full rounded-full bg-gradient-to-tr from-indigo-700 via-purple-700 to-blue-600 flex items-center justify-center border border-white/15">
          {status === 'agent' ? (
            <Bot className="w-1/2 h-1/2 text-cyan-300" />
          ) : (
            <span>{getInitials(fallback || alt)}</span>
          )}
        </div>
      )}

      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full ring-2 ring-[#0B0F19]',
            STATUS_MAP[status],
            DOT_SIZE_MAP[size],
            status === 'online' && 'animate-pulse'
          )}
        />
      )}
    </div>
  );
}
