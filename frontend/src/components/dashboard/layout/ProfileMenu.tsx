'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Settings, CreditCard, LogOut, Sparkles, LayoutDashboard, Users } from 'lucide-react';
import { getAccountAvatar } from '@/lib/avatarHelper';
import { supabase } from '@/lib/supabase';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function ProfileMenu() {
  const router = useRouter();
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('user@sprintflow.ai');
  const [userRole, setUserRole] = useState('developer');
  const [userAvatar, setUserAvatar] = useState<string | null>(null);

  useEffect(() => {
    try {
      router.prefetch('/profile');
      router.prefetch('/dashboard');
      router.prefetch('/team');
      router.prefetch('/pricing');
      router.prefetch('/dashboard/admin');
    } catch {}

    const syncUser = async () => {
      let currentId = '';
      let currentEmail = '';

      const savedUser = localStorage.getItem('sprintflow_user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed.id) currentId = parsed.id;
          if (parsed.email) {
            currentEmail = parsed.email;
            setUserEmail(parsed.email);
          }
          if (parsed.name) setUserName(parsed.name);
          if (parsed.role) setUserRole(parsed.role);

          // Resolve cached avatar specific to this account
          if (
            parsed.avatar &&
            !parsed.avatar.includes('images.unsplash.com') &&
            !parsed.avatar.includes('/team/')
          ) {
            setUserAvatar(parsed.avatar);
          } else {
            setUserAvatar(getAccountAvatar(parsed.email, parsed.name));
          }
        } catch {
          // Fallback defaults
        }
      }

      // Live synchronize with Supabase profiles table to fetch uploaded bucket avatar
      try {
        if (currentId || currentEmail) {
          const query = currentId
            ? supabase.from('profiles').select('full_name, avatar_url, role').eq('id', currentId).maybeSingle()
            : supabase.from('profiles').select('full_name, avatar_url, role').eq('email', currentEmail).maybeSingle();

          const { data: prof } = await query;
          if (prof) {
            if (prof.full_name && prof.full_name.toLowerCase() !== 'admin') {
              setUserName(prof.full_name);
            }
            if (prof.role) setUserRole(prof.role);

            if (
              prof.avatar_url &&
              !prof.avatar_url.includes('images.unsplash.com') &&
              !prof.avatar_url.includes('/team/')
            ) {
              setUserAvatar(prof.avatar_url);
              // Update localStorage cache
              if (savedUser) {
                try {
                  const u = JSON.parse(savedUser);
                  u.avatar = prof.avatar_url;
                  localStorage.setItem('sprintflow_user', JSON.stringify(u));
                } catch {}
              }
            } else if (
              prof.avatar_url &&
              (prof.avatar_url.includes('/team/') || prof.avatar_url.includes('images.unsplash.com'))
            ) {
              // Cleanse database of legacy /team/ URL
              try {
                if (currentId) {
                  await supabase.from('profiles').update({ avatar_url: null }).eq('id', currentId);
                } else if (currentEmail) {
                  await supabase.from('profiles').update({ avatar_url: null }).eq('email', currentEmail);
                }
              } catch {}
              setUserAvatar(getAccountAvatar(currentEmail, prof.full_name));
            }
          }
        }
      } catch (err) {
        console.warn('ProfileMenu live sync notice:', err);
      }
    };

    syncUser();

    const handleAvatarUpdate = (e: CustomEvent) => {
      if (
        e.detail &&
        !e.detail.includes('images.unsplash.com') &&
        !e.detail.includes('/team/')
      ) {
        setUserAvatar(e.detail);
      } else {
        setUserAvatar(getAccountAvatar(userEmail, userName));
      }
    };

    window.addEventListener('sprintflow-avatar-changed' as any, handleAvatarUpdate);
    window.addEventListener('storage', syncUser);

    return () => {
      window.removeEventListener('sprintflow-avatar-changed' as any, handleAvatarUpdate);
      window.removeEventListener('storage', syncUser);
    };
  }, [userEmail, userName]);

  const handleLogout = () => {
    localStorage.removeItem('sprintflow_user');
    window.location.href = '/login';
  };

  const effectiveAvatar = userAvatar || getAccountAvatar(userEmail, userName);

  const initials = userName
    ? userName
        .split(' ')
        .map((n) => n[0])
        .filter(Boolean)
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'SF'
    : 'SF';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center rounded-full p-0.5 border border-line/80 hover:border-signal/60 transition-all focus:outline-none group cursor-pointer bg-surface shadow-sm hover:shadow-[0_0_14px_rgba(210,255,0,0.25)]">
        <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden flex items-center justify-center ring-2 ring-signal/40 group-hover:ring-signal transition-all bg-surface-2 shadow-inner">
          <img
            src={effectiveAvatar}
            alt={userName}
            className="w-full h-full object-cover scale-110 transition-transform duration-300 group-hover:scale-120"
            style={{
              objectPosition: 'center 18%',
              imageRendering: 'auto',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'translateZ(0)',
            }}
            onError={(e) => {
              const fallback = getAccountAvatar(userEmail, userName);
              const target = e.currentTarget as HTMLImageElement;
              if (target.src !== fallback) {
                target.src = fallback;
              }
            }}
          />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-ok border-2 border-surface rounded-full shadow-sm" />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-68 border border-line bg-surface/95 backdrop-blur-2xl text-text p-2.5 shadow-2xl z-50 rounded-2xl">
        <DropdownMenuLabel className="p-3">
          <div className="flex items-center gap-3">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-signal/20 border-2 border-signal/40 flex items-center justify-center font-mono font-bold text-sm text-signal shrink-0 overflow-hidden shadow-md">
              <img
                src={effectiveAvatar}
                alt={userName}
                className="w-full h-full object-cover scale-110"
                style={{
                  objectPosition: 'center 18%',
                  imageRendering: 'auto',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0)',
                }}
                onError={(e) => {
                  const fallback = getAccountAvatar(userEmail, userName);
                  const target = e.currentTarget as HTMLImageElement;
                  if (target.src !== fallback) {
                    target.src = fallback;
                  }
                }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-text truncate font-sans">{userName}</div>
              <div className="text-[11px] text-muted font-normal font-mono truncate">{userEmail}</div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-signal/15 text-signal border border-signal/30 text-[10px] font-mono uppercase font-medium">
              <Sparkles className="w-3 h-3 text-signal" />
              <span>{userRole}</span>
            </span>
            <span className="text-[10px] text-ok font-mono font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-ok animate-pulse" />
              Live Online
            </span>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-line" />

        <Link href="/profile" prefetch={true} className="block w-full">
          <DropdownMenuItem className="flex items-center gap-2.5 cursor-pointer text-xs py-2 px-2.5 rounded-xl hover:bg-surface-2 hover:text-text transition-colors">
            <User className="w-4 h-4 text-signal" />
            <span className="font-medium">My Profile & Account</span>
          </DropdownMenuItem>
        </Link>

        <Link href="/dashboard" prefetch={true} className="block w-full">
          <DropdownMenuItem className="flex items-center gap-2.5 cursor-pointer text-xs py-2 px-2.5 rounded-xl hover:bg-surface-2 hover:text-text transition-colors">
            <LayoutDashboard className="w-4 h-4 text-cyan-400" />
            <span>Mission Control Dashboard</span>
          </DropdownMenuItem>
        </Link>

        <Link href="/team" prefetch={true} className="block w-full">
          <DropdownMenuItem className="flex items-center gap-2.5 cursor-pointer text-xs py-2 px-2.5 rounded-xl hover:bg-surface-2 hover:text-text transition-colors">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Team Directory</span>
          </DropdownMenuItem>
        </Link>

        <Link href="/pricing" prefetch={true} className="block w-full">
          <DropdownMenuItem className="flex items-center gap-2.5 cursor-pointer text-xs py-2 px-2.5 rounded-xl hover:bg-surface-2 hover:text-text transition-colors">
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>Pricing & Plans</span>
          </DropdownMenuItem>
        </Link>

        <Link href="/dashboard/admin" prefetch={true} className="block w-full">
          <DropdownMenuItem className="flex items-center gap-2.5 cursor-pointer text-xs py-2 px-2.5 rounded-xl hover:bg-surface-2 hover:text-text transition-colors">
            <Settings className="w-4 h-4 text-muted" />
            <span>Workspace Settings</span>
          </DropdownMenuItem>
        </Link>

        <DropdownMenuSeparator className="bg-line" />

        <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2.5 cursor-pointer text-xs py-2 px-2.5 rounded-xl text-danger hover:text-danger hover:bg-danger/10 focus:text-danger transition-colors">
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
