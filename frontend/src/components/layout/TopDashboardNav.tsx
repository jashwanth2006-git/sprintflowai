'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, MoreHorizontal } from 'lucide-react';
import { getNavSectionsForRole, ROLE_NAVIGATION_META, NavItem } from '@/config/navigation';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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

export function TopDashboardNav() {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = React.useState(false);
  const moreRef = React.useRef<HTMLDivElement>(null);

  // Dynamic capacity to use full page width and show all available options
  const [maxPrimary, setMaxPrimary] = React.useState<number>(10);

  // Initial state strictly resolves from pathname or saved client role
  const [currentRole, setCurrentRole] = React.useState<string>(() => {
    const pathRole = resolvePathRole(pathname);
    if (pathRole) return pathRole;
    return getClientSavedRole();
  });

  // Once mounted on client, synchronize client-persisted role for shared feature routes
  React.useEffect(() => {
    const pathRole = resolvePathRole(pathname);
    if (pathRole) {
      setCurrentRole(pathRole);
    } else {
      const saved = getClientSavedRole();
      setCurrentRole(saved);
    }
  }, [pathname]);

  // Adjust visible count dynamically based on actual screen width
  React.useEffect(() => {
    const calculateCapacity = () => {
      const width = window.innerWidth;
      if (width >= 1680) {
        // Ultra-wide / 1080p full display: show up to 12 items
        setMaxPrimary(12);
      } else if (width >= 1440) {
        // Large desktop: show up to 9 items
        setMaxPrimary(9);
      } else if (width >= 1200) {
        // Standard desktop: show up to 7 items
        setMaxPrimary(7);
      } else if (width >= 992) {
        // Laptop: show up to 5 items
        setMaxPrimary(5);
      } else if (width >= 640) {
        // Tablet: show up to 4 items
        setMaxPrimary(4);
      } else {
        // Mobile: show up to 3 items
        setMaxPrimary(3);
      }
    };

    calculateCapacity();
    window.addEventListener('resize', calculateCapacity);
    return () => window.removeEventListener('resize', calculateCapacity);
  }, []);

  // Listen to real-time role changes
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

  // Close "More" dropdown when clicking outside or pressing Escape
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMoreOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const roleMeta = ROLE_NAVIGATION_META[currentRole] || ROLE_NAVIGATION_META['developer'] || ROLE_NAVIGATION_META['admin'];
  const sections = React.useMemo(() => getNavSectionsForRole(currentRole), [currentRole]);

  // Flatten all navigation items in order with their parent section title, deduplicating any identical hrefs
  const allItems = React.useMemo(() => {
    const list: Array<NavItem & { sectionTitle: string }> = [];
    const seenHrefs = new Set<string>();
    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        if (!seenHrefs.has(item.href)) {
          seenHrefs.add(item.href);
          list.push({ ...item, sectionTitle: sec.title });
        }
      });
    });
    return list;
  }, [sections]);

  // Split into primary items and excess items
  const primaryItems = allItems.slice(0, maxPrimary);
  const excessItems = allItems.slice(maxPrimary);

  // Check if current active page is among the excess items
  const isExcessItemActive = excessItems.some((item) => {
    return item.href === '/dashboard'
      ? pathname === '/dashboard' || pathname === roleMeta.path
      : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
  });

  const activeExcessItem = excessItems.find((item) => {
    return item.href === '/dashboard'
      ? pathname === '/dashboard' || pathname === roleMeta.path
      : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
  });

  return (
    <nav className="w-full bg-ink/95 border-b border-line backdrop-blur-xl sticky top-16 z-20">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-12 w-full gap-2">
          
          {/* Left: Horizontal Navigation Tabs (Full Page Available Width) */}
          <div className="flex items-center gap-1 sm:gap-2 h-full min-w-0 overflow-x-auto no-scrollbar py-0.5">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard' || pathname === roleMeta.path
                  : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={`${item.label}-${item.href}`}
                  href={item.href}
                  prefetch={true}
                  className={cn(
                    'h-full flex items-center gap-2 px-3 sm:px-4 text-xs font-medium border-b-2 transition-all whitespace-nowrap relative group shrink-0',
                    isActive
                      ? 'border-signal text-text font-semibold bg-signal/10 shadow-[0_2px_10px_rgba(198,255,61,0.15)]'
                      : 'border-transparent text-muted hover:text-text hover:bg-surface-2 hover:border-line'
                  )}
                >
                  <Icon
                    className={cn(
                      'w-3.5 h-3.5 shrink-0 transition-colors',
                      isActive ? 'text-signal' : 'text-muted group-hover:text-text'
                    )}
                  />
                  <span>{item.label}</span>

                  {item.badge && (
                    <Badge
                      variant={item.badgeVariant || 'default'}
                      size="sm"
                      className="font-mono text-[9px] px-1.5 py-0 ml-1 hidden md:inline-flex"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Excess Items "More" Dropdown Toggle (Triggers on Click) */}
          {excessItems.length > 0 && (
            <div ref={moreRef} className="relative h-full flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setIsMoreOpen((prev) => !prev)}
                className={cn(
                  'h-full flex items-center gap-1.5 px-3 sm:px-4 text-xs font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer select-none rounded-t-lg',
                  isExcessItemActive || isMoreOpen
                    ? 'border-signal text-text font-semibold bg-signal/15 shadow-[0_2px_10px_rgba(198,255,61,0.15)]'
                    : 'border-transparent text-muted hover:text-text hover:bg-surface-2 hover:border-line'
                )}
                aria-expanded={isMoreOpen}
                aria-haspopup="true"
              >
                <MoreHorizontal className="w-4 h-4 text-signal" />
                <span>
                  {isExcessItemActive && activeExcessItem ? activeExcessItem.label : 'More'}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-surface-2 text-text border border-line">
                  +{excessItems.length}
                </span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-200',
                    isMoreOpen ? 'rotate-180 text-signal' : 'text-muted'
                  )}
                />
                {isExcessItemActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-signal ml-0.5 animate-pulse" />
                )}
              </button>

              {/* Click-Triggered Dropdown Box */}
              {isMoreOpen && (
                <div
                  className="absolute right-0 top-full mt-1.5 w-72 sm:w-80 rounded-2xl bg-surface border border-line shadow-2xl backdrop-blur-2xl p-2.5 z-50 animate-in fade-in-0 zoom-in-95 duration-150"
                >
                  <div className="px-2.5 py-2 border-b border-line flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-muted tracking-wider">
                      Additional Tools & Views
                    </span>
                    <Badge variant="outline" size="sm" className="text-[9px] font-mono px-2 py-0.5 border-line text-muted bg-surface-2">
                      {excessItems.length} more
                    </Badge>
                  </div>

                  <div className="max-h-[65vh] overflow-y-auto space-y-1.5 p-1 pr-1.5 custom-scrollbar">
                    {excessItems.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        pathname === item.href ||
                        (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));

                      return (
                        <Link
                          key={`more-${item.label}-${item.href}`}
                          href={item.href}
                          prefetch={true}
                          onClick={() => setIsMoreOpen(false)}
                          className={cn(
                            'flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all group',
                            isActive
                              ? 'bg-signal/15 text-text border border-signal/40 font-semibold'
                              : 'text-muted hover:text-text hover:bg-surface-2'
                          )}
                        >
                          <div
                            className={cn(
                              'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors',
                              isActive
                                ? 'bg-signal/20 border-signal/40 text-signal'
                                : 'bg-surface-2 border-line text-muted group-hover:text-text group-hover:border-muted/30'
                            )}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-medium text-slate-200 group-hover:text-white truncate">
                                {item.label}
                              </span>
                              {item.badge && (
                                <Badge
                                  variant={item.badgeVariant || 'default'}
                                  size="sm"
                                  className="font-mono text-[9px] px-1.5 py-0 shrink-0"
                                >
                                  {item.badge}
                                </Badge>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-[10px] text-slate-500 truncate group-hover:text-slate-400 transition-colors">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </nav>
  );
}
