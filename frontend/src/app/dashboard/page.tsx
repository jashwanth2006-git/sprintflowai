'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UnassignedRoleView } from '@/components/auth/UnassignedRoleView';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';
import { supabase } from '@/lib/supabase';
import { userRoleService } from '@/services/userRoleService';

export default function DashboardIndexPage() {
  const router = useRouter();
  const [isUnassigned, setIsUnassigned] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 1. Listen for real-time role change events
    const handleRoleChange = (e: CustomEvent<string>) => {
      const newRole = e.detail;
      if (newRole && newRole !== 'unassigned' && ROLES.some((r) => r.id === newRole)) {
        router.replace(`/dashboard/${newRole}`);
      } else {
        setIsUnassigned(true);
        setIsLoading(false);
      }
    };

    window.addEventListener('sprintflow-role-change' as any, handleRoleChange);

    // 2. Check current session & database state
    const checkRole = async () => {
      const savedUser = localStorage.getItem('sprintflow_user');
      let email = '';
      let cachedRole = '';

      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          email = parsed.email || '';
          cachedRole = parsed.role || '';
        } catch {
          // ignore
        }
      }

      // If no local email, check Supabase auth
      if (!email) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data?.user?.email) {
            email = data.user.email;
          }
        } catch {
          // ignore
        }
      }

      if (!email && !cachedRole) {
        router.replace('/login');
        return;
      }

      // Live verify role against database
      if (email) {
        try {
          const { data: dbRole } = await supabase
            .from('user_roles')
            .select('role, status')
            .ilike('email', email)
            .maybeSingle();

          let activeRole = dbRole?.role || null;
          if (!activeRole) {
            const apiRes = await userRoleService.getMyRole(email);
            activeRole = apiRes?.role || null;
          }

          if (activeRole && ROLES.some((r) => r.id === activeRole)) {
            const updatedUser = savedUser ? JSON.parse(savedUser) : {};
            localStorage.setItem(
              'sprintflow_user',
              JSON.stringify({ ...updatedUser, email, role: activeRole })
            );
            router.replace(`/dashboard/${activeRole}`);
            return;
          }
        } catch (err) {
          console.warn('[DashboardIndexPage] DB role check fallback:', err);
        }
      }

      // Check cached role
      if (cachedRole && cachedRole !== 'unassigned' && ROLES.some((r) => r.id === cachedRole)) {
        router.replace(`/dashboard/${cachedRole}`);
        return;
      }

      // User has authenticated, but no active role assigned in user_roles table
      setIsUnassigned(true);
      setIsLoading(false);
    };

    checkRole();

    return () => {
      window.removeEventListener('sprintflow-role-change' as any, handleRoleChange);
    };
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        <p className="text-xs text-slate-400 font-mono">Verifying workspace permissions...</p>
      </div>
    );
  }

  if (isUnassigned) {
    return <UnassignedRoleView />;
  }

  return null;
}
