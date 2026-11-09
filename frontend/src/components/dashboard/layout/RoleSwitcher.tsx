'use client';

import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Shield, UserCheck, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const ROLES = [
  { id: 'admin', name: 'Platform Admin', path: '/dashboard/admin', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  { id: 'project-manager', name: 'Project Manager', path: '/dashboard/project-manager', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' },
  { id: 'product-owner', name: 'Product Owner', path: '/dashboard/product-owner', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
  { id: 'scrum-master', name: 'Scrum Master', path: '/dashboard/scrum-master', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  { id: 'team-lead', name: 'Team Leader', path: '/dashboard/team-lead', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  { id: 'developer', name: 'Developer', path: '/dashboard/developer', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  { id: 'qa', name: 'QA Engineer', path: '/dashboard/qa', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  { id: 'client', name: 'Client', path: '/dashboard/client', color: 'text-slate-300 bg-slate-500/10 border-slate-500/30' },
];

export default function RoleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();

  // Helper to read currently stored active role from localStorage or path
  const getStoredRole = React.useCallback((): string => {
    // 1. Direct role root path check
    for (const r of ROLES) {
      if (pathname === r.path || pathname.startsWith(`${r.path}/`)) {
        return r.id;
      }
    }
    // 2. Saved user role from localStorage
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('sprintflow_user');
        if (saved) {
          const u = JSON.parse(saved);
          if (u.role && ROLES.some((r) => r.id === u.role)) {
            return u.role;
          }
        }
      } catch {
        // ignore
      }
    }
    return 'developer';
  }, [pathname]);

  const [activeRoleId, setActiveRoleId] = React.useState<string>(getStoredRole);

  // When pathname changes: only update role if user lands on an explicit role root path
  React.useEffect(() => {
    for (const r of ROLES) {
      if (pathname === r.path || pathname.startsWith(`${r.path}/`)) {
        setActiveRoleId(r.id);
        try {
          const saved = localStorage.getItem('sprintflow_user');
          const u = saved ? JSON.parse(saved) : {};
          if (u.role !== r.id) {
            localStorage.setItem('sprintflow_user', JSON.stringify({ ...u, role: r.id }));
          }
        } catch {
          // ignore
        }
        return;
      }
    }
    // If on a shared page (/dashboard/projects, /dashboard/sprints, etc.), KEEP current active role!
    const stored = getStoredRole();
    setActiveRoleId((prev) => prev || stored);
  }, [pathname, getStoredRole]);

  // Listen to external role change events
  React.useEffect(() => {
    const handleRoleEvent = (e: any) => {
      if (e.detail && ROLES.some((r) => r.id === e.detail)) {
        setActiveRoleId(e.detail);
      }
    };
    window.addEventListener('sprintflow-role-change', handleRoleEvent);
    return () => window.removeEventListener('sprintflow-role-change', handleRoleEvent);
  }, []);

  const currentRole = ROLES.find((r) => r.id === activeRoleId) || ROLES[0];

  const handleRoleChange = (role: typeof ROLES[0]) => {
    try {
      const savedUser = localStorage.getItem('sprintflow_user');
      const user = savedUser ? JSON.parse(savedUser) : {};
      localStorage.setItem(
        'sprintflow_user',
        JSON.stringify({
          ...user,
          role: role.id,
        })
      );
      window.dispatchEvent(new CustomEvent('sprintflow-role-change', { detail: role.id }));
    } catch {
      // ignore
    }
    router.push(role.path);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-1.5 rounded-full border glass-panel bg-slate-900/80 hover:bg-slate-800/90 text-xs font-semibold text-white transition-all focus:outline-none cursor-pointer">
        <Shield className="w-3.5 h-3.5 text-indigo-400" />
        <span className="hidden sm:inline">Role:</span>
        <span className={`px-2 py-0.5 rounded-full border text-[11px] font-mono ${currentRole.color}`}>
          {currentRole.name}
        </span>
        <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 glass-panel border-white/10 bg-[#0B0F19]/95 backdrop-blur-2xl text-slate-200 shadow-2xl p-1.5">
        <DropdownMenuLabel className="text-xs text-slate-400 font-mono px-2 py-1.5">
          Switch Dashboard Role
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10 my-1" />

        <DropdownMenuGroup>
          {ROLES.map((role) => {
            const isSelected =
              pathname === role.path ||
              pathname.startsWith(`${role.path}/`) ||
              (role.id === currentRole.id);

            return (
              <DropdownMenuItem
                key={role.id}
                onClick={() => handleRoleChange(role)}
                className="flex items-center justify-between cursor-pointer hover:bg-white/[0.08] focus:bg-white/[0.08] text-xs py-2 px-3 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSelected ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'
                    }`}
                  />
                  <span className={isSelected ? 'font-bold text-white' : 'text-slate-300'}>
                    {role.name}
                  </span>
                </div>
                {isSelected && <UserCheck className="w-3.5 h-3.5 text-indigo-400" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
