'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  SearchX, 
  Lock, 
  ArrowLeft, 
  RefreshCw 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';
import { userRoleService } from '@/services/userRoleService';
import { supabase } from '@/lib/supabase';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';

export function UnassignedRoleView() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = React.useState<string>('guest@sprintflow.ai');
  const [isChecking, setIsChecking] = React.useState(false);

  React.useEffect(() => {
    // 1. Resolve email from localStorage or Supabase Auth
    try {
      const savedUser = localStorage.getItem('sprintflow_user');
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.email) setEmail(user.email);
      }
    } catch {
      // ignore
    }

    supabase.auth.getUser().then(({ data }) => {
      if (data?.user?.email) {
        setEmail(data.user.email);
      }
    });

    // 2. Listen to real-time role changes
    const handleRoleChange = (e: CustomEvent<string>) => {
      const newRole = e.detail;
      if (newRole && newRole !== 'unassigned' && ROLES.some((r) => r.id === newRole)) {
        showToast({
          title: 'Role Synchronized in Real-Time',
          description: `Assigned as '${newRole}'. Redirecting to dashboard...`,
          variant: 'success',
        });
        window.location.href = `/dashboard/${newRole}`;
      }
    };

    window.addEventListener('sprintflow-role-change' as any, handleRoleChange);
    return () => {
      window.removeEventListener('sprintflow-role-change' as any, handleRoleChange);
    };
  }, [showToast]);

  // Check Status Again
  const handleCheckStatus = async () => {
    setIsChecking(true);
    try {
      const cleanEmail = email.trim().toLowerCase();

      // 1. Direct query to Supabase user_roles
      let activeRole: string | null = null;
      try {
        const { data: dbRole } = await supabase
          .from('user_roles')
          .select('role, status')
          .ilike('email', cleanEmail)
          .maybeSingle();

        if (dbRole?.role && dbRole.status === 'assigned') {
          activeRole = dbRole.role;
        }
      } catch (err) {
        console.warn('Direct Supabase check error:', err);
      }

      // 2. Query via backend service
      if (!activeRole) {
        const res = await userRoleService.getMyRole(cleanEmail);
        if (res && res.role) {
          activeRole = res.role;
        }
      }

      if (activeRole && ROLES.some((r) => r.id === activeRole)) {
        showToast({
          title: 'Role Assigned!',
          description: `You are assigned as '${activeRole}'. Redirecting...`,
          variant: 'success',
        });
        
        const savedUser = localStorage.getItem('sprintflow_user');
        const user = savedUser ? JSON.parse(savedUser) : {};
        localStorage.setItem(
          'sprintflow_user',
          JSON.stringify({
            ...user,
            email: cleanEmail,
            role: activeRole,
          })
        );
        window.dispatchEvent(new CustomEvent('sprintflow-role-change', { detail: activeRole }));
        window.location.href = `/dashboard/${activeRole}`;
      } else {
        showToast({
          title: 'No Result Found',
          description: 'No active role assigned to this account yet in user_roles table.',
          variant: 'error',
        });
      }
    } catch (err: any) {
      showToast({
        title: 'Status Check Failed',
        description: err.message || 'Could not verify role record',
        variant: 'error',
      });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-6 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Main Error / No Results Card */}
        <GlassCard className="p-8 sm:p-10 border-amber-500/30 bg-slate-950/80 backdrop-blur-2xl relative overflow-hidden shadow-2xl shadow-amber-950/20 text-center">
          
          {/* Ambient Amber Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

          {/* Icon Badge */}
          <div className="relative mx-auto w-20 h-20 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6 shadow-inner">
            <SearchX className="w-10 h-10 animate-pulse" />
            <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-900 border border-amber-500/40 flex items-center justify-center">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <Badge variant="amber" size="sm" className="font-mono text-xs px-3 py-1 uppercase tracking-wider">
              ACCESS RESTRICTED • NO ROLE ASSIGNED
            </Badge>
            <Badge variant="outline" size="sm" className="border-slate-700 text-slate-400 text-xs font-mono">
              user_roles table: NULL
            </Badge>
          </div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading tracking-tight mb-3">
            No Results Found
          </h1>

          <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed mb-6">
            You have authenticated successfully, but an administrator has not yet assigned a role to your account in the <code className="text-amber-300 font-mono text-xs bg-amber-500/10 px-1.5 py-0.5 rounded">user_roles</code> database table.
          </p>

          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed mb-8">
            SprintFlow AI enforces strict multi-tenant role isolation. Dashboard tools, backlog items, sprint pipelines, and tasks are strictly partitioned by role and cannot be merged or shown without an assigned role.
          </p>

          {/* Account Details Box */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 max-w-md mx-auto text-left space-y-2 mb-8 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-400">
              <span>Account Email:</span>
              <span className="text-white font-bold">{email}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Database Status:</span>
              <span className="text-amber-400 font-bold">Unassigned (Pending)</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Assigned Workspace:</span>
              <span className="text-cyan-400">SprintFlow AI HQ</span>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-2 border-slate-700 text-slate-300 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
                Return to Home Page
              </Button>
            </Link>

            <Button
              variant="gradient"
              size="sm"
              onClick={handleCheckStatus}
              disabled={isChecking}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
              Check Status Again
            </Button>
          </div>
        </GlassCard>

      </div>
    </div>
  );
}
