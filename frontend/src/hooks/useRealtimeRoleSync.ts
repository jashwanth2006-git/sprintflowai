'use client';

import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { userRoleService } from '@/services/userRoleService';
import { useToast } from '@/components/ui/toast';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';

/**
 * Real-Time Role Synchronization Hook
 * Listens directly to Supabase Realtime WebSocket changes on the `user_roles` table.
 * Automatically synchronizes session and redirects to the newly assigned role dashboard in real-time.
 */
export function useRealtimeRoleSync() {
  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();

  React.useEffect(() => {
    let email = '';
    let currentRole = 'unassigned';

    try {
      const savedUser = localStorage.getItem('sprintflow_user');
      if (savedUser) {
        const user = JSON.parse(savedUser);
        email = user.email?.trim().toLowerCase() || '';
        currentRole = user.role || 'unassigned';
      }
    } catch {
      // ignore JSON errors
    }

    // Also check Supabase Auth session if localStorage email is empty
    const resolveEmail = async () => {
      if (!email) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data?.user?.email) {
            email = data.user.email.trim().toLowerCase();
          }
        } catch {
          // ignore
        }
      }

      if (!email) return;

      // 1. Initial live check against Supabase user_roles
      try {
        const { data: roleRow, error } = await supabase
          .from('user_roles')
          .select('role, status')
          .ilike('email', email)
          .maybeSingle();

        let liveRole = roleRow?.role || null;

        if (!liveRole) {
          const rec = await userRoleService.getMyRole(email);
          liveRole = rec?.role || null;
        }

        const resolvedRole = liveRole && ROLES.some((r) => r.id === liveRole) ? liveRole : 'unassigned';

        // Check if user is currently on an explicit role route (/dashboard/admin, /dashboard/client, etc.)
        const isExplicitRolePath = ROLES.some((r) => pathname === r.path || pathname.startsWith(`${r.path}/`));

        // Only override on initial load if user is at root /dashboard, /dashboard/unassigned, or has no active role
        if (!isExplicitRolePath && (pathname === '/dashboard' || pathname === '/dashboard/unassigned' || !currentRole || currentRole === 'unassigned')) {
          if (resolvedRole !== currentRole) {
            const savedUser = localStorage.getItem('sprintflow_user');
            const userObj = savedUser ? JSON.parse(savedUser) : {};
            localStorage.setItem(
              'sprintflow_user',
              JSON.stringify({ ...userObj, email, role: resolvedRole })
            );
            window.dispatchEvent(new CustomEvent('sprintflow-role-change', { detail: resolvedRole }));

            if (pathname === '/dashboard' || pathname === '/dashboard/unassigned') {
              if (resolvedRole !== 'unassigned') {
                router.push(`/dashboard/${resolvedRole}`);
              }
            }
          }
        }
      } catch (err) {
        console.warn('[useRealtimeRoleSync] Live role check notice:', err);
      }

      // 2. Real-Time Supabase WebSocket Subscription on `user_roles`
      const channelId = Math.random().toString(36).substring(2, 9);
      const channelName = `rt-roles-sync-${channelId}`;

      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*', // INSERT, UPDATE, DELETE
            schema: 'public',
            table: 'user_roles',
          },
          (payload: any) => {
            // Immediate Kick-out on User Delete
            if (payload.eventType === 'DELETE') {
              const oldRow = payload.old;
              if (oldRow?.email?.trim().toLowerCase() === email.toLowerCase()) {
                localStorage.removeItem('sprintflow_user');
                supabase.auth.signOut().catch(() => {});
                window.location.href = '/login?deleted=true';
                return;
              }
            }

            const newRecord = payload.new;
            if (!newRecord || !newRecord.email) return;

            if (newRecord.email.trim().toLowerCase() === email.toLowerCase()) {
              // Immediate Kick-out on User Block
              if (newRecord.is_blocked || newRecord.status === 'suspended' || newRecord.status === 'revoked') {
                const notice = {
                  isBlocked: true,
                  email,
                  blockType: newRecord.block_type || (newRecord.status === 'revoked' ? 'permanent' : 'temporary'),
                  blockedByName: newRecord.blocked_by_name || 'System Administrator',
                  blockedByRole: newRecord.blocked_by_role || 'admin',
                  blockReason: newRecord.block_reason || 'Access suspended by administrator',
                  blockedAt: newRecord.blocked_at || new Date().toISOString(),
                };
                localStorage.setItem('sprintflow_blocked_notice', JSON.stringify(notice));
                localStorage.removeItem('sprintflow_user');
                supabase.auth.signOut().catch(() => {});
                window.location.href = '/login?blocked=true';
                return;
              }

              const newRole = newRecord.role && ROLES.some((r: any) => r.id === newRecord.role)
                ? newRecord.role
                : 'unassigned';

              const savedUser = localStorage.getItem('sprintflow_user');
              const userObj = savedUser ? JSON.parse(savedUser) : {};

              if (userObj.role !== newRole) {
                localStorage.setItem(
                  'sprintflow_user',
                  JSON.stringify({ ...userObj, email, role: newRole })
                );

                window.dispatchEvent(new CustomEvent('sprintflow-role-change', { detail: newRole }));

                showToast({
                  title: 'Role Synchronized in Real-Time',
                  description: `Database role updated to '${newRole}'. Switching dashboard...`,
                  variant: 'success',
                });

                if (newRole !== 'unassigned') {
                  window.location.href = `/dashboard/${newRole}`;
                } else {
                  window.location.href = '/dashboard/unassigned';
                }
              }
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    resolveEmail();
  }, [pathname, router, showToast]);
}
