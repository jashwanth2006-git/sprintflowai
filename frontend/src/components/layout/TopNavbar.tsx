'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, Search, Bot, Sparkles, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { WorkspaceSwitcher } from '@/components/workspace/WorkspaceSwitcher';
import NotificationDropdown from '@/components/dashboard/layout/NotificationDropdown';
import ProfileMenu from '@/components/dashboard/layout/ProfileMenu';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';
import { cn } from '@/lib/utils';

export interface TopNavbarProps {
  onMenuToggle: () => void;
  onRightPanelToggle?: () => void;
  isRightPanelOpen?: boolean;
  className?: string;
}

export function TopNavbar({
  onMenuToggle,
  onRightPanelToggle,
  isRightPanelOpen = false,
  className,
}: TopNavbarProps) {
  const pathname = usePathname();
  const [searchVal, setSearchVal] = React.useState('');

  const resolveActiveRole = React.useCallback(() => {
    const matched = ROLES.find((r) => pathname === r.path || pathname.startsWith(`${r.path}/`));
    if (matched) return matched;
    if (typeof window !== 'undefined') {
      try {
        const savedUser = localStorage.getItem('sprintflow_user');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          if (user.role === 'unassigned') {
            return {
              id: 'unassigned',
              name: 'Unassigned',
              color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
              path: '/dashboard/unassigned',
            };
          }
          const normalizedRole = user.role === 'manager' ? 'project-manager' :
                                user.role === 'team-leader' ? 'team-lead' : user.role;
          const found = ROLES.find((r) => r.id === normalizedRole);
          if (found) return found;
        }
      } catch {
        // ignore
      }
    }
    return ROLES[0];
  }, [pathname]);

  const [activeRoleName, setActiveRoleName] = React.useState(() => resolveActiveRole().name);
  const [activeRoleColor, setActiveRoleColor] = React.useState(() => resolveActiveRole().color);
  const [activeRoleId, setActiveRoleId] = React.useState<string>(() => resolveActiveRole().id);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const current = resolveActiveRole();
    setActiveRoleName(current.name);
    setActiveRoleColor(current.color);
    setActiveRoleId(current.id);
  }, [resolveActiveRole]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  React.useEffect(() => {
    const syncRole = () => {
      // 1. From path
      const matched = ROLES.find(
        (r) => pathname === r.path || pathname.startsWith(`${r.path}/`)
      );
      if (matched) {
        setActiveRoleName(matched.name);
        setActiveRoleColor(matched.color);
        setActiveRoleId(matched.id);
        return;
      }

      // 2. From localStorage
      try {
        const savedUser = localStorage.getItem('sprintflow_user');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          if (user.role === 'unassigned') {
            setActiveRoleName('Unassigned');
            setActiveRoleColor('text-amber-400 bg-amber-500/10 border-amber-500/30');
            setActiveRoleId('unassigned');
            return;
          }
          const normalizedRole = user.role === 'manager' ? 'project-manager' :
                                user.role === 'team-leader' ? 'team-lead' : user.role;
          const found = ROLES.find((r) => r.id === normalizedRole);
          if (found) {
            setActiveRoleName(found.name);
            setActiveRoleColor(found.color);
            setActiveRoleId(found.id);
            return;
          }
        }
      } catch {
        // ignore
      }

      setActiveRoleName('Developer');
      setActiveRoleId('developer');
    };

    syncRole();
    window.addEventListener('sprintflow-role-change', syncRole);
    window.addEventListener('storage', syncRole);
    return () => {
      window.removeEventListener('sprintflow-role-change', syncRole);
      window.removeEventListener('storage', syncRole);
    };
  }, [pathname]);

  return (
    <header
      className={cn(
        'h-16 border-b border-white/10 bg-[#0B0F19]/90 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors',
        className
      )}
    >
      {/* Left: Brand Logo, Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenuToggle}
          className="p-2 rounded-xl glass-panel border border-white/10 text-slate-300 hover:text-white lg:hidden cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span className="sr-only">Toggle navigation menu</span>
        </button>

        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-[1.5px] shadow-lg shadow-indigo-500/25 shrink-0">
            <div className="w-full h-full bg-white/95 rounded-[9px] flex items-center justify-center p-1 overflow-hidden">
              <Image
                src="/logo.png"
                alt="SprintFlow AI Logo"
                width={28}
                height={28}
                className="object-contain"
              />
            </div>
          </div>
          <span className="font-heading font-bold text-lg text-white tracking-tight leading-tight hidden xs:inline-block">
            SprintFlow <span className="text-gradient">AI</span>
          </span>
        </Link>

        <div className="hidden md:block h-5 w-[1px] bg-white/10" />

        <div className="hidden sm:block">
          <Breadcrumbs />
        </div>
      </div>

      {/* Center: Compact Sleek Search Bar */}
      <div className="hidden md:flex items-center relative w-44 lg:w-60">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder="Search (⌘K)"
          className="w-full h-8 pl-8 pr-9 rounded-full text-xs font-normal bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 transition-all outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-500 bg-slate-900 border border-white/10 px-1 py-0.2 rounded shadow-sm">
          ⌘K
        </kbd>
      </div>

      {/* Right: Actions (Copilot Toggle, Read-Only Role Badge, Notifications, Profile) */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onRightPanelToggle && (
          <Button
            variant={isRightPanelOpen ? 'gradient' : 'glass'}
            size="xs"
            onClick={onRightPanelToggle}
            className="gap-1.5 h-8 px-2.5 sm:px-3 text-xs"
          >
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline font-heading font-medium">Copilot</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </Button>
        )}

        {/* Workspace Switcher: strictly restricted to Platform Admin on Admin pages to prevent unauthorized role switching */}
        {activeRoleId === 'admin' && pathname.startsWith('/dashboard/admin') && (
          <WorkspaceSwitcher />
        )}
        
        {/* Read-Only Verified Role Badge (Dropdown Removed as Requested) */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border glass-panel bg-slate-900/80 text-xs font-semibold text-white shadow-sm">
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline text-slate-400 text-[11px]">Role:</span>
          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${activeRoleColor}`}>
            {activeRoleName}
          </span>
        </div>

        <NotificationDropdown />
        <ProfileMenu />
      </div>
    </header>
  );
}
