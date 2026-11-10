'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getNavSectionsForRole, ROLE_NAVIGATION_META } from '@/config/navigation';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

// Deterministic resolution based purely on pathname (guaranteed identical on server SSR and client initial hydration)
function resolvePathRole(pathname: string): string | null {
  if (pathname === '/dashboard/unassigned' || pathname.startsWith('/dashboard/unassigned/')) {
    return 'unassigned';
  }
  for (const role of ROLES) {
    if (pathname === role.path || pathname.startsWith(`${role.path}/`)) {
      return role.id;
    }
  }
  return null;
}

function getClientSavedRole(): string {
  if (typeof window === 'undefined') return 'developer';
  try {
    const savedUser = localStorage.getItem('sprintflow_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      if (user.role && (user.role === 'unassigned' || ROLES.some((r) => r.id === user.role))) {
        return user.role;
      }
    }
  } catch {
    // ignore
  }
  return 'developer';
}

export function Sidebar({
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
  className,
}: SidebarProps) {
  const pathname = usePathname();

  // Initial state strictly resolves from pathname (deterministic across server & client)
  const [currentRole, setCurrentRole] = React.useState<string>(() => resolvePathRole(pathname) || 'developer');

  // Once mounted on client, synchronize client-persisted role for shared feature routes
  React.useEffect(() => {
    const pathRole = resolvePathRole(pathname);
    if (pathRole) {
      setCurrentRole(pathRole);
    } else {
      const saved = getClientSavedRole();
      setCurrentRole((prev) => (prev && prev !== 'developer' ? prev : saved));
    }
  }, [pathname]);

  // Listen for real-time role change broadcast
  React.useEffect(() => {
    const handleCustomRoleChange = (e: any) => {
      if (e.detail) {
        setCurrentRole(e.detail);
      }
    };

    window.addEventListener('sprintflow-role-change', handleCustomRoleChange);
    return () => {
      window.removeEventListener('sprintflow-role-change', handleCustomRoleChange);
    };
  }, []);

  const roleMeta = ROLE_NAVIGATION_META[currentRole] || ROLE_NAVIGATION_META['developer'] || ROLE_NAVIGATION_META['admin'];
  const activeSections = React.useMemo(() => getNavSectionsForRole(currentRole), [currentRole]);
  const RoleIcon = roleMeta.icon;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-150"
        />
      )}

      {/* Sidebar Container (Slide-out Drawer) */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 bg-surface border-r border-line flex flex-col justify-between transition-transform duration-200 w-72 shadow-2xl',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className
        )}
      >
        <div>
          {/* Logo Header */}
          <div className="h-16 flex items-center justify-between px-4 sm:px-5 border-b border-line">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-7 h-7 rounded-lg bg-signal text-signal-ink flex items-center justify-center font-mono font-black text-xs shadow-sm shrink-0">
                SF
              </div>
              {!isCollapsed && (
                <div className="flex flex-col">
                  <span className="font-semibold text-base text-text tracking-tight leading-tight">
                    SprintFlow <span className="font-mono text-xs text-muted font-normal">AI</span>
                  </span>
                  <span className={cn('text-[10px] font-mono font-semibold tracking-wider uppercase text-muted')}>
                    {roleMeta.name}
                  </span>
                </div>
              )}
            </Link>

            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:flex p-1.5 rounded-lg text-muted hover:text-text hover:bg-surface-2 transition-colors cursor-pointer"
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {isCollapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Navigation Links Sections */}
          <div className="p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-160px)]">
            {activeSections.map((section) => (
              <div key={section.title} className="space-y-1">
                {!isCollapsed && (
                  <span className="px-3 text-[10px] font-mono font-bold text-muted uppercase tracking-wider block mb-1">
                    {section.title}
                  </span>
                )}

                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === '/dashboard'
                      ? pathname === '/dashboard' || pathname === roleMeta.path
                      : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={`${section.title}-${item.label}-${item.href}`}
                      href={item.href}
                      prefetch={true}
                      onClick={onClose}
                      title={isCollapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors group relative',
                        isActive
                          ? 'bg-signal/15 text-text border border-signal/40 font-semibold'
                          : 'text-muted hover:text-text hover:bg-surface-2',
                        isCollapsed && 'justify-center px-0'
                      )}
                    >
                      <Icon
                        className={cn(
                          'w-4 h-4 shrink-0 transition-colors',
                          isActive
                            ? 'text-signal'
                            : 'text-muted group-hover:text-text'
                        )}
                      />

                      {!isCollapsed && (
                        <div className="flex-1 flex items-center justify-between truncate">
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <Badge
                              variant={item.badgeVariant || 'default'}
                              size="sm"
                              className="ml-2 font-mono text-[9px] px-1.5 py-0"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Footer Badge */}
        <div className="p-3 border-t border-line">
          {!isCollapsed ? (
            <div
              className={cn(
                'p-3 rounded-2xl border border-line bg-surface-2 text-center transition-colors'
              )}
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-text">
                <RoleIcon className={cn('w-3.5 h-3.5 text-signal')} />
                <span>{roleMeta.name}</span>
              </div>
              <p className="text-[10px] text-muted mt-0.5 font-mono">
                {roleMeta.statusNote}
              </p>
            </div>
          ) : (
            <div className="flex justify-center p-1">
              <div
                className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center border border-line bg-surface-2'
                )}
                title={roleMeta.name}
              >
                <RoleIcon className="w-4 h-4 text-signal" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
