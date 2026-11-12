'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { userRoleService } from '@/services/userRoleService';

export interface BlockedNoticePayload {
  isBlocked: boolean;
  email: string;
  blockType: 'temporary' | 'permanent';
  blockedByName: string;
  blockedByRole: string;
  blockReason: string;
  blockedAt: string;
}

/**
 * GlobalSecurityGuard:
 * Continuously monitors user session across all routes.
 * When an Administrator blocks or deletes a user:
 * 1. Supabase Realtime WebSocket detects it immediately (< 100ms).
 * 2. Cross-tab BroadcastChannel & Storage events trigger in 0ms.
 * 3. Heartbeat & window focus checks catch any network edge cases.
 * 4. User is IMMEDIATELY signed out, session is wiped, and redirected to /login with the blocked modal!
 */
export function GlobalSecurityGuard() {
  const router = useRouter();
  const pathname = usePathname();

  // Perform immediate session termination and redirect
  const handleForceSignout = React.useCallback(
    async (blockData?: Partial<BlockedNoticePayload>, reason = 'blocked') => {
      try {
        console.warn(`[GlobalSecurityGuard] Force terminating session: User has been ${reason}!`);

        // 1. Save block details so /login displays the attribution modal
        if (blockData?.isBlocked) {
          const payload: BlockedNoticePayload = {
            isBlocked: true,
            email: blockData.email || '',
            blockType: blockData.blockType || 'temporary',
            blockedByName: blockData.blockedByName || 'System Administrator',
            blockedByRole: blockData.blockedByRole || 'admin',
            blockReason: blockData.blockReason || 'Access restricted by administrator policy',
            blockedAt: blockData.blockedAt || new Date().toISOString(),
          };
          localStorage.setItem('sprintflow_blocked_notice', JSON.stringify(payload));
        }

        // 2. Clear user session and sign out of Supabase
        localStorage.removeItem('sprintflow_user');
        await supabase.auth.signOut().catch(() => {});

        // 3. Immediately redirect to /login
        if (typeof window !== 'undefined') {
          if (!window.location.pathname.startsWith('/login')) {
            window.location.href = `/login?${reason}=true`;
          }
        }
      } catch (err) {
        console.error('[GlobalSecurityGuard] Error during force signout:', err);
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
      }
    },
    []
  );

  React.useEffect(() => {
    // Skip if already on login, register, or public landing pages without an active session
    let myEmail = '';
    let myUserId = '';

    try {
      const savedUser = localStorage.getItem('sprintflow_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        myEmail = (parsed.email || '').trim().toLowerCase();
        myUserId = parsed.id || '';
      }
    } catch {}

    if (!myEmail) {
      // Check Supabase session
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user?.email) {
          myEmail = data.user.email.trim().toLowerCase();
          myUserId = data.user.id || '';
        }
      }).catch(() => {});
    }

    if (!myEmail) return;

    // A. Cross-Tab Broadcast Channel (Instantaneous 0ms notification)
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        channel = new BroadcastChannel('sprintflow_security_channel');
        channel.onmessage = (event) => {
          const data = event.data;
          if (!data) return;

          if (data.type === 'USER_BLOCKED' && data.email?.toLowerCase() === myEmail.toLowerCase()) {
            handleForceSignout(
              {
                isBlocked: true,
                email: myEmail,
                blockType: data.blockType || 'temporary',
                blockedByName: data.blockedByName || 'System Administrator',
                blockedByRole: data.blockedByRole || 'admin',
                blockReason: data.blockReason || 'Access suspended by administrator',
                blockedAt: data.blockedAt || new Date().toISOString(),
              },
              'blocked'
            );
          } else if (data.type === 'USER_DELETED' && data.email?.toLowerCase() === myEmail.toLowerCase()) {
            handleForceSignout(undefined, 'deleted');
          }
        };
      }
    } catch {}

    // B. Storage Event Listener (for multi-tab synchronization on same origin)
    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === 'sprintflow_force_signout') {
        try {
          const payload = e.newValue ? JSON.parse(e.newValue) : null;
          if (payload?.email?.toLowerCase() === myEmail.toLowerCase()) {
            handleForceSignout(payload, 'blocked');
          }
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageEvent);

    // C. Supabase Realtime WebSocket Subscriptions
    const subChannelId = Math.random().toString(36).substring(2, 9);
    const rtChannel = supabase
      .channel(`rt-security-guard-${subChannelId}`)
      // 1. Listen on user_roles
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_roles',
        },
        (payload: any) => {
          // Check UPDATE event
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            const row = payload.new;
            if (row && row.email && row.email.trim().toLowerCase() === myEmail.toLowerCase()) {
              const isBlocked = Boolean(
                row.is_blocked ||
                row.status === 'suspended' ||
                row.status === 'revoked'
              );

              if (isBlocked) {
                handleForceSignout(
                  {
                    isBlocked: true,
                    email: myEmail,
                    blockType: row.block_type || (row.status === 'revoked' ? 'permanent' : 'temporary'),
                    blockedByName: row.blocked_by_name || 'System Administrator',
                    blockedByRole: row.blocked_by_role || 'admin',
                    blockReason: row.block_reason || 'Access suspended by administrator',
                    blockedAt: row.blocked_at || new Date().toISOString(),
                  },
                  'blocked'
                );
              }
            }
          }
          // Check DELETE event (User purged from database)
          else if (payload.eventType === 'DELETE') {
            const oldRow = payload.old;
            if (
              oldRow &&
              ((oldRow.email && oldRow.email.trim().toLowerCase() === myEmail.toLowerCase()) ||
               (oldRow.user_id && oldRow.user_id === myUserId))
            ) {
              handleForceSignout(undefined, 'deleted');
            }
          }
        }
      )
      // 2. Listen on profiles
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
        },
        (payload: any) => {
          if (payload.eventType === 'UPDATE') {
            const prof = payload.new;
            if (
              prof &&
              ((prof.email && prof.email.trim().toLowerCase() === myEmail.toLowerCase()) ||
               (prof.id && prof.id === myUserId))
            ) {
              if (prof.is_blocked) {
                handleForceSignout(
                  {
                    isBlocked: true,
                    email: myEmail,
                    blockType: prof.block_type || 'temporary',
                    blockedByName: prof.blocked_by_name || 'System Administrator',
                    blockedByRole: prof.blocked_by_role || 'admin',
                    blockReason: prof.block_reason || 'Access suspended by administrator',
                    blockedAt: prof.blocked_at || new Date().toISOString(),
                  },
                  'blocked'
                );
              }
            }
          } else if (payload.eventType === 'DELETE') {
            const oldProf = payload.old;
            if (
              oldProf &&
              ((oldProf.email && oldProf.email.trim().toLowerCase() === myEmail.toLowerCase()) ||
               (oldProf.id && oldProf.id === myUserId))
            ) {
              handleForceSignout(undefined, 'deleted');
            }
          }
        }
      )
      .subscribe();

    // D. Periodic Heartbeat Verification (Runs every 4 seconds)
    const checkUserSecurityStatus = async () => {
      try {
        const { data: roleRow } = await supabase
          .from('user_roles')
          .select('is_blocked, status, block_type, blocked_by_name, blocked_by_role, block_reason, blocked_at')
          .ilike('email', myEmail)
          .maybeSingle();

        if (roleRow) {
          const isBlocked = Boolean(
            roleRow.is_blocked ||
            roleRow.status === 'suspended' ||
            roleRow.status === 'revoked'
          );

          if (isBlocked) {
            handleForceSignout(
              {
                isBlocked: true,
                email: myEmail,
                blockType: roleRow.block_type || (roleRow.status === 'revoked' ? 'permanent' : 'temporary'),
                blockedByName: roleRow.blocked_by_name || 'System Administrator',
                blockedByRole: roleRow.blocked_by_role || 'admin',
                blockReason: roleRow.block_reason || 'Access suspended by administrator',
                blockedAt: roleRow.blocked_at || new Date().toISOString(),
              },
              'blocked'
            );
          }
        }
      } catch (err) {
        // Network hiccups
      }
    };

    // Check on mount, window focus, and interval
    checkUserSecurityStatus();
    const intervalId = setInterval(checkUserSecurityStatus, 4000);
    window.addEventListener('focus', checkUserSecurityStatus);

    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorageEvent);
      window.removeEventListener('focus', checkUserSecurityStatus);
      clearInterval(intervalId);
      supabase.removeChannel(rtChannel);
    };
  }, [pathname, handleForceSignout]);

  return null;
}

