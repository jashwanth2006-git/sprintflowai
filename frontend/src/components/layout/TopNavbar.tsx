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
        'h-16 border-b border-line bg-ink/90 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors',
        className
      )}
    >
      {/* Left: Brand Logo, Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenuToggle}
          className="p-2 rounded-xl bg-surface border border-line text-muted hover:text-text lg:hidden cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span className="sr-only">Toggle navigation menu</span>
        </button>

        {/* Brand Logo - Mission Control Solid Lime Mark */}
        <Link href="/" prefetch={true} className="flex items-center gap-2.5 group shrink-0">
          <div className="w-7 h-7 rounded-lg bg-signal text-signal-ink flex items-center justify-center font-mono font-black text-xs shadow-sm group-hover:scale-105 transition-transform shrink-0">
            SF
          </div>
          <span className="font-semibold text-base text-text tracking-tight leading-tight hidden xs:inline-block">
            SprintFlow <span className="font-mono text-xs text-muted font-normal">AI</span>
          </span>
        </Link>

        <div className="hidden md:block h-5 w-[1px] bg-line" />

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
          className="w-full h-8 pl-8 pr-9 rounded-full text-xs font-normal bg-surface-2 border border-line text-text placeholder:text-muted transition-all outline-none focus:border-signal/70 focus:ring-1 focus:ring-signal/40"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-muted bg-surface border border-line px-1 py-0.2 rounded shadow-sm">
          ⌘K
        </kbd>
      </div>

      {/* Right: Actions (Copilot Toggle, Read-Only Role Badge, Notifications, Profile) */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onRightPanelToggle && (
          <Button
            variant={isRightPanelOpen ? 'default' : 'secondary'}
            size="xs"
            onClick={onRightPanelToggle}
            className="gap-1.5 h-8 px-2.5 sm:px-3 text-xs"
          >
            <Bot className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-mono font-medium">Copilot</span>
            <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" />
          </Button>
        )}

        {/* Workspace Switcher: strictly restricted to Platform Admin on Admin pages to prevent unauthorized role switching */}
        {activeRoleId === 'admin' && pathname.startsWith('/dashboard/admin') && (
          <WorkspaceSwitcher />
        )}
        
        {/* Read-Only Verified Role Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-surface text-xs font-medium text-text shadow-sm">
          <Shield className="w-3.5 h-3.5 text-muted" />
          <span className="hidden sm:inline text-muted text-[11px] font-mono">Role:</span>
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
