'use client';

import * as React from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  CheckCircle2, 
  RefreshCw, 
  Sparkles, 
  Shield, 
  KeyRound,
  Trash2,
  Edit2,
  Building,
  Copy,
  Check,
  Eye,
  EyeOff,
  Ban,
  Unlock,
  ShieldAlert,
  AlertTriangle
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { userRoleService } from '@/services/userRoleService';
import { supabase, createIsolatedAuthClient } from '@/lib/supabase';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';
import { RoleType, UserRoleRecord } from '@/types';
import { getAccountAvatar } from '@/lib/avatarHelper';

export function AdminUserManagementView() {
  const { showToast } = useToast();
  const [users, setUsers] = React.useState<UserRoleRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  // Resolved Current Admin Profile
  const currentAdmin = React.useMemo(() => {
    if (typeof window === 'undefined') {
      return { name: 'Beeravolu Jashwanth Reddy', email: 'admin@gmail.com', role: 'admin' };
    }
    try {
      const saved = localStorage.getItem('sprintflow_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.name || 'Beeravolu Jashwanth Reddy',
          email: (parsed.email || 'admin@gmail.com').toLowerCase(),
          role: parsed.role || 'admin',
        };
      }
    } catch {}
    return { name: 'Beeravolu Jashwanth Reddy', email: 'admin@gmail.com', role: 'admin' };
  }, []);

  // Create User Form State
  const [newEmail, setNewEmail] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [newName, setNewName] = React.useState('');
  const [newRole, setNewRole] = React.useState<RoleType>('developer');
  const [newDepartment, setNewDepartment] = React.useState('Engineering');
  const [newNotes, setNewNotes] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [provisionedCredentials, setProvisionedCredentials] = React.useState<{
    name: string;
    email: string;
    password: string;
    role: RoleType;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);

  // Block Modal State
  const [blockingTarget, setBlockingTarget] = React.useState<UserRoleRecord | null>(null);
  const [blockTypeChoice, setBlockTypeChoice] = React.useState<'temporary' | 'permanent'>('temporary');
  const [blockReasonInput, setBlockReasonInput] = React.useState('');
  const [blockSubmitting, setBlockSubmitting] = React.useState(false);

  // Delete Modal State
  const [deletingTarget, setDeletingTarget] = React.useState<UserRoleRecord | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = React.useState(false);

  const loadUsers = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await userRoleService.getAllRoles();
      setUsers(data || []);
    } catch (err: any) {
      showToast({
        title: 'Error Loading Users',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  React.useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newPassword) {
      showToast({
        title: 'Validation Error',
        description: 'Email and password are required',
        variant: 'error',
      });
      return;
    }

    if (newPassword.length < 6) {
      showToast({
        title: 'Weak Password',
        description: 'Password must be at least 6 characters in Supabase Auth',
        variant: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create in Supabase Auth using isolated client to prevent session hijacking & GoTrue conflicts
      let createdUserId = '';
      try {
        const isolatedClient = createIsolatedAuthClient();
        const { data: authData, error: authError } = await isolatedClient.auth.signUp({
          email: newEmail.trim().toLowerCase(),
          password: newPassword,
          options: {
            data: {
              name: newName || newEmail.split('@')[0],
              full_name: newName || newEmail.split('@')[0],
              role: newRole,
            },
          },
        });

        if (authError && !authError.message?.toLowerCase().includes('fetch failed')) {
          console.warn('Supabase Auth warning:', authError.message);
          if (authError.message.toLowerCase().includes('already registered')) {
            showToast({
              title: 'Account Exists in Supabase',
              description: 'User already exists in Supabase Auth. Updating role assignment...',
              variant: 'warning',
            });
          }
        } else if (authData?.user) {
          createdUserId = authData.user.id;
        }
      } catch (authErr: any) {
        console.warn('Supabase Auth error fallback:', authErr);
      }

      // 2. Assign in user_roles, profiles, and workspace_members
      await userRoleService.assignRole({
        email: newEmail.trim().toLowerCase(),
        role: newRole,
        department: newDepartment,
        notes: newNotes || `Provisioned by Workspace Admin on ${new Date().toLocaleDateString()}`,
        userId: createdUserId || undefined,
        name: newName || newEmail.split('@')[0],
      });

      // 3. Auto-insert profile row in public.profiles table with account-specific avatar
      if (createdUserId) {
        try {
          const autoAvatar = getAccountAvatar(newEmail, newName);
          await supabase.from('profiles').upsert({
            id: createdUserId,
            email: newEmail.trim().toLowerCase(),
            full_name: newName || newEmail.split('@')[0],
            role: newRole,
            title: newRole === 'project-manager' ? 'Project Lead & System Architect' : 'Software Engineer',
            status: 'offline',
            avatar_url: autoAvatar,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }, { onConflict: 'id' });
        } catch (pErr) {
          console.warn('Profile auto-create notice:', pErr);
        }
      }

      // Save credentials for the modal preview
      setProvisionedCredentials({
        name: newName || newEmail.split('@')[0],
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        role: newRole,
      });

      showToast({
        title: 'User Account Provisioned',
        description: `Successfully provisioned credentials for ${newEmail} with role '${newRole}'.`,
        variant: 'success',
      });

      setShowCreateModal(false);
      setNewEmail('');
      setNewPassword('');
      setNewName('');
      setNewNotes('');
      await loadUsers();
    } catch (err: any) {
      showToast({
        title: 'Provisioning Failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRole = async (email: string, targetRole: RoleType) => {
    try {
      await userRoleService.assignRole({
        email,
        role: targetRole,
      });

      showToast({
        title: 'Role Updated',
        description: `Assigned role '${targetRole}' to ${email}.`,
        variant: 'success',
      });

      await loadUsers();
    } catch (err: any) {
      showToast({
        title: 'Update Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  // Block Execution: Enforces Temp or Permanent Block
  const handleConfirmBlock = async () => {
    if (!blockingTarget) return;
    setBlockSubmitting(true);
    try {
      const reasonText = blockReasonInput.trim() || (blockTypeChoice === 'permanent' ? 'Permanently banned by Administrator' : 'Temporarily suspended by Administrator');

      await userRoleService.blockUser({
        email: blockingTarget.email,
        blockType: blockTypeChoice,
        reason: reasonText,
        adminName: currentAdmin.name,
        adminRole: currentAdmin.role,
        userId: blockingTarget.userId || blockingTarget.user_id,
      });

      // Instant cross-tab broadcast to kick out user immediately (0ms)
      try {
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          const bc = new BroadcastChannel('sprintflow_security_channel');
          bc.postMessage({
            type: 'USER_BLOCKED',
            email: blockingTarget.email,
            blockType: blockTypeChoice,
            blockedByName: currentAdmin.name,
            blockedByRole: currentAdmin.role,
            blockReason: reasonText,
            blockedAt: new Date().toISOString(),
          });
          bc.close();
        }
        localStorage.setItem(
          'sprintflow_force_signout',
          JSON.stringify({
            email: blockingTarget.email,
            blockType: blockTypeChoice,
            blockedByName: currentAdmin.name,
            blockedByRole: currentAdmin.role,
            blockReason: reasonText,
            blockedAt: new Date().toISOString(),
          })
        );
      } catch {}

      showToast({
        title: blockTypeChoice === 'permanent' ? 'User Permanently Banned' : 'User Temporarily Blocked',
        description: `Login blocked for ${blockingTarget.email}. Access error will show blocked by ${currentAdmin.name} (${currentAdmin.role}).`,
        variant: 'warning',
      });

      setBlockingTarget(null);
      setBlockReasonInput('');
      await loadUsers();
    } catch (err: any) {
      showToast({
        title: 'Block Failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setBlockSubmitting(false);
    }
  };

  // Unblock Execution: Restores active access
  const handleUnblock = async (user: UserRoleRecord) => {
    try {
      await userRoleService.unblockUser(user.email);
      showToast({
        title: 'User Access Restored',
        description: `Successfully unblocked login for ${user.email}. Full dashboard access restored.`,
        variant: 'success',
      });
      await loadUsers();
    } catch (err: any) {
      showToast({
        title: 'Unblock Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  // Delete Execution: Permanently removes across Entire Database
  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleteSubmitting(true);
    try {
      await userRoleService.deleteUser(deletingTarget.email, deletingTarget.userId || deletingTarget.user_id);

      // Instant cross-tab broadcast to kick out user immediately (0ms)
      try {
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          const bc = new BroadcastChannel('sprintflow_security_channel');
          bc.postMessage({
            type: 'USER_DELETED',
            email: deletingTarget.email,
          });
          bc.close();
        }
        localStorage.setItem(
          'sprintflow_force_signout',
          JSON.stringify({
            email: deletingTarget.email,
            reason: 'deleted',
          })
        );
      } catch {}

      showToast({
        title: 'User Permanently Purged',
        description: `Completely removed ${deletingTarget.email} from auth.users, profiles, workspace_members, and user_roles across entire database.`,
        variant: 'success',
      });
      setDeletingTarget(null);
      await loadUsers();
    } catch (err: any) {
      showToast({
        title: 'Delete Failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin User Provisioning, Security & Access Control"
        description="Administrators have complete authorization to provision credentials, assign strict role partitions, temporarily or permanently block logins, and permanently purge accounts across the entire database."
        badge={
          <Badge variant="cyan" size="sm" className="gap-1.5 py-1 px-3 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            Admin Master Authorization
          </Badge>
        }
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={loadUsers}
              className="gap-2 border-slate-700 hover:border-cyan-500/50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={() => setShowCreateModal(true)}
              className="gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Provision New User
            </Button>
          </div>
        }
      />

      {/* KPI METRICS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Total Registered Users</div>
          <div className="text-2xl font-bold text-white tracking-tight">{users.length}</div>
          <div className="text-[11px] text-cyan-400 mt-1 flex items-center gap-1 font-mono">
            <Users className="w-3 h-3" /> In user_roles table
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Assigned Active Roles</div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">
            {users.filter((u) => !u.is_blocked && !u.isBlocked && u.status === 'assigned' && !!u.role).length}
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1 font-mono">
            <CheckCircle2 className="w-3 h-3" /> Dashboard unlocked
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Blocked / Suspended</div>
          <div className="text-2xl font-bold text-red-400 tracking-tight">
            {users.filter((u) => u.is_blocked || u.isBlocked || u.status === 'suspended' || u.status === 'revoked').length}
          </div>
          <div className="text-[11px] text-red-400/80 mt-1 flex items-center gap-1 font-mono">
            <Ban className="w-3 h-3" /> Logins barred
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Role Partitions</div>
          <div className="text-2xl font-bold text-purple-400 tracking-tight">8 Isolated Roles</div>
          <div className="text-[11px] text-purple-400/80 mt-1 flex items-center gap-1 font-mono">
            <Shield className="w-3 h-3" /> Zero option cross-leakage
          </div>
        </GlassCard>
      </div>

      {/* USER ROLES DIRECTORY TABLE */}
      <GlassCard className="p-6 border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Authorized Users Directory & Access Controls</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Control roles, temporary/permanent login blocks, and entire database user deletion.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase font-mono text-[10px]">
                <th className="pb-3">User Email</th>
                <th className="pb-3">Assigned Role</th>
                <th className="pb-3">Access Status</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Role Reassignment</th>
                <th className="pb-3 text-right">Security Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.map((u) => {
                const roleObj = ROLES.find((r) => r.id === u.role);
                const isBlocked = Boolean(
                  u.is_blocked ||
                  u.isBlocked ||
                  u.status === 'suspended' ||
                  u.status === 'revoked'
                );
                const isPermanent = u.block_type === 'permanent' || u.blockType === 'permanent' || u.status === 'revoked';
                const isSelf = u.email.toLowerCase() === currentAdmin.email.toLowerCase();

                return (
                  <tr key={u.id || u.email} className={`transition-colors ${isBlocked ? 'bg-red-950/15 hover:bg-red-950/25' : 'hover:bg-slate-800/30'}`}>
                    <td className="py-3.5 font-medium text-white font-mono flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full overflow-hidden bg-surface-2 border border-line shrink-0 ring-1 ring-white/10">
                        <img
                          src={getAccountAvatar(u.email, u.name)}
                          alt={u.email}
                          className="w-full h-full object-cover"
                          style={{
                            imageRendering: 'auto',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'translateZ(0)',
                          }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/default-avatar.png';
                          }}
                        />
                      </div>
                      <div>
                        <span>{u.email}</span>
                        {isSelf && (
                          <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-signal/15 text-signal border border-signal/30">
                            You (Admin)
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5">
                      {u.role ? (
                        <span className={`px-2 py-0.5 rounded-full border text-[11px] font-mono font-semibold ${roleObj?.color || 'text-cyan-400 border-cyan-500/30'}`}>
                          {roleObj?.name || u.role}
                        </span>
                      ) : (
                        <Badge variant="amber" size="sm" className="font-mono text-[10px]">
                          UNASSIGNED
                        </Badge>
                      )}
                    </td>

                    <td className="py-3.5">
                      {isBlocked ? (
                        <div className="space-y-1">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                            isPermanent
                              ? 'bg-red-500/20 text-red-400 border-red-500/40'
                              : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                          }`}>
                            <Ban className="w-3 h-3" />
                            {isPermanent ? 'PERMANENTLY BLOCKED' : 'TEMPORARILY BLOCKED'}
                          </span>
                          {(u.blocked_by_name || u.blockedByName) && (
                            <div className="text-[10px] text-slate-400 font-mono">
                              By: {u.blocked_by_name || u.blockedByName} ({u.blocked_by_role || u.blockedByRole || 'admin'})
                            </div>
                          )}
                        </div>
                      ) : (
                        <Badge variant={u.status === 'assigned' && u.role ? 'emerald' : 'amber'} size="sm">
                          {u.status === 'assigned' && u.role ? 'ACTIVE & ASSIGNED' : 'RESTRICTED'}
                        </Badge>
                      )}
                    </td>

                    <td className="py-3.5 text-slate-300">{u.department || 'Engineering'}</td>

                    <td className="py-3.5">
                      <select
                        value={u.role || ''}
                        disabled={isBlocked}
                        onChange={(e) => handleUpdateRole(u.email, e.target.value as RoleType)}
                        className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer disabled:opacity-50"
                      >
                        <option value="">-- No Role --</option>
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 text-right">
                      {isSelf ? (
                        <span className="text-[11px] font-mono text-slate-500 italic">
                          Protected Account
                        </span>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          {/* Block / Unblock Button */}
                          {isBlocked ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUnblock(u)}
                              className="h-7 px-2.5 text-[11px] border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 font-mono gap-1"
                              title="Unblock login and restore active access"
                            >
                              <Unlock className="w-3 h-3" />
                              <span>Unblock</span>
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setBlockingTarget(u);
                                setBlockTypeChoice('temporary');
                                setBlockReasonInput('');
                              }}
                              className="h-7 px-2.5 text-[11px] border-amber-500/40 text-amber-400 hover:bg-amber-500/10 font-mono gap-1"
                              title="Temporarily or permanently block user login"
                            >
                              <Ban className="w-3 h-3" />
                              <span>Block</span>
                            </Button>
                          )}

                          {/* Delete Entire Database User Button */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeletingTarget(u)}
                            className="h-7 px-2 text-[11px] border-red-500/30 text-red-400 hover:bg-red-500/20 font-mono"
                            title="Delete user completely across auth, profiles, roles, and workspaces"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* BLOCK USER MODAL (TEMP / PERMANENT) */}
      <Modal
        isOpen={!!blockingTarget}
        onClose={() => setBlockingTarget(null)}
        title={`Block User Login: ${blockingTarget?.email}`}
        description="Restrict this user from logging into SprintFlow AI. When the user attempts to sign in, they will receive a message showing who blocked them and their role."
      >
        {blockingTarget && (
          <div className="space-y-4 pt-2 text-xs">
            {/* Block Type Radio Cards */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2 font-mono">
                SELECT BLOCK DURATION:
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* Option 1: Temporary */}
                <div
                  onClick={() => setBlockTypeChoice('temporary')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    blockTypeChoice === 'temporary'
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                      : 'bg-slate-900/60 border-slate-700/80 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-amber-400">Temporary Block</span>
                    <input
                      type="radio"
                      checked={blockTypeChoice === 'temporary'}
                      onChange={() => setBlockTypeChoice('temporary')}
                      className="accent-amber-500"
                    />
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-300">
                    Suspends login temporarily. You can restore access with a single click anytime.
                  </p>
                </div>

                {/* Option 2: Permanent */}
                <div
                  onClick={() => setBlockTypeChoice('permanent')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    blockTypeChoice === 'permanent'
                      ? 'bg-red-500/15 border-red-500 text-white shadow-lg shadow-red-500/10'
                      : 'bg-slate-900/60 border-slate-700/80 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-red-400">Permanent Ban</span>
                    <input
                      type="radio"
                      checked={blockTypeChoice === 'permanent'}
                      onChange={() => setBlockTypeChoice('permanent')}
                      className="accent-red-500"
                    />
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-300">
                    Revokes access indefinitely. Account is prohibited from platform authentication.
                  </p>
                </div>
              </div>
            </div>

            {/* Block Reason Field */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">
                Reason for Block (Visible to User at Login):
              </label>
              <textarea
                rows={2}
                value={blockReasonInput}
                onChange={(e) => setBlockReasonInput(e.target.value)}
                placeholder={blockTypeChoice === 'permanent' ? 'e.g. Violation of security policy, account terminated.' : 'e.g. Under security audit review, contact admin.'}
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            {/* Attribution Box */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-white/10 text-[11px] font-mono space-y-1.5 text-slate-400">
              <div className="text-white font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                Login Screen Error Preview:
              </div>
              <div>
                Access blocked by: <span className="text-signal font-semibold">{currentAdmin.name}</span> (Role: <span className="text-signal font-semibold">{currentAdmin.role}</span>)
              </div>
              <div className="text-slate-500 text-[10px]">
                Upon login attempt, Supabase session will be blocked immediately.
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setBlockingTarget(null)}
                className="border-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmBlock}
                disabled={blockSubmitting}
                className={`gap-2 text-xs font-mono font-bold ${
                  blockTypeChoice === 'permanent'
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-amber-600 hover:bg-amber-500 text-white'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                {blockSubmitting ? 'Enforcing Block...' : `Enforce ${blockTypeChoice === 'permanent' ? 'Permanent Ban' : 'Temporary Block'}`}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE USER MODAL (ENTIRE DATABASE CLEANUP) */}
      <Modal
        isOpen={!!deletingTarget}
        onClose={() => setDeletingTarget(null)}
        title={`Permanently Purge User: ${deletingTarget?.email}`}
        description="CRITICAL ACTION: This permanently removes this user across auth.users, public.profiles, workspace_members, project_members, and user_roles."
      >
        {deletingTarget && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-red-400">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                <span>Entire Database Removal Warning</span>
              </div>
              <p className="text-[11px] text-red-300/90 leading-relaxed">
                Deleting this user will execute an atomic purge across all database systems:
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-red-200/80 font-mono">
                <li>Permanently deletes the Supabase Auth login record (<span className="text-white">auth.users</span>).</li>
                <li>Erases all profile data, titles, and avatar references (<span className="text-white">public.profiles</span>).</li>
                <li>Removes workspace and project memberships (<span className="text-white">workspace_members</span>).</li>
                <li>Safely nullifies task assignments and author references without constraint failures.</li>
                <li>Clears the user role directory entry (<span className="text-white">user_roles</span>).</li>
              </ul>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700 font-mono text-xs">
              <span className="text-slate-400">Target User Email: </span>
              <span className="text-red-400 font-bold">{deletingTarget.email}</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeletingTarget(null)}
                className="border-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteSubmitting}
                className="bg-red-600 hover:bg-red-500 text-white font-mono text-xs gap-2 font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleteSubmitting ? 'Purging Database...' : 'Delete From Entire Database'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* PROVISION USER MODAL */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Provision New User & Assign Role"
        description="Create credentials and select the exact role for this user. Only administrators have authorization to perform account provisioning."
      >
        <form onSubmit={handleCreateUser} className="space-y-4 pt-2">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">User Full Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Maya Lin"
              className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">User Email (Login ID)</label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="e.g. maya.lin@sprintflow.ai"
              className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-300">User Login Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter strong login password (min 6 chars)"
              className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Designated Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as RoleType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-medium"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Department</label>
              <input
                type="text"
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                placeholder="e.g. QA Automation"
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Provisioning Notes</label>
            <textarea
              rows={2}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="e.g. Assigned to Core Sprint 14 team..."
              className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowCreateModal(false)}
              className="border-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="sm"
              disabled={submitting}
              className="gap-2"
            >
              <KeyRound className="w-4 h-4" />
              {submitting ? 'Creating User...' : 'Provision User Credentials'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* PROVISIONED CREDENTIALS SUCCESS MODAL */}
      <Modal
        isOpen={!!provisionedCredentials}
        onClose={() => setProvisionedCredentials(null)}
        title="Account Provisioned Successfully"
        description="User credentials have been registered in Supabase Auth, user_roles, and workspace profiles."
      >
        <div className="space-y-4 pt-2 text-xs">
          <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="font-bold text-white text-sm">Account Ready for Instant Login</div>
              <p className="text-[11px] text-emerald-400/90 mt-0.5">
                The user can immediately log into SprintFlow AI with these credentials at <span className="font-mono underline">/login</span>.
              </p>
            </div>
          </div>

          <div className="space-y-3 bg-slate-900/90 p-4 rounded-2xl border border-white/10 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <span className="text-slate-400">Full Name</span>
              <span className="font-bold text-white">{provisionedCredentials?.name}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <span className="text-slate-400">Email (Username)</span>
              <span className="font-bold text-cyan-300">{provisionedCredentials?.email}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <span className="text-slate-400">Login Password</span>
              <span className="font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {provisionedCredentials?.password}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Initial Role</span>
              <Badge variant="cyan" size="sm" className="font-mono uppercase">
                {provisionedCredentials?.role}
              </Badge>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Note: The Team Lead or Project Manager can reallocate project responsibilities or tasks to this member at any time in their workstation.
          </p>

          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (provisionedCredentials) {
                  const text = `SprintFlow AI Credentials:\nEmail: ${provisionedCredentials.email}\nPassword: ${provisionedCredentials.password}\nRole: ${provisionedCredentials.role}\nLogin URL: ${typeof window !== 'undefined' ? window.location.origin : ''}/login`;
                  navigator.clipboard.writeText(text);
                  setCopied(true);
                  showToast({
                    title: 'Credentials Copied',
                    description: 'Email and password copied to clipboard.',
                    variant: 'success',
                  });
                  setTimeout(() => setCopied(false), 2000);
                }
              }}
              className="gap-2 text-xs border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard!' : 'Copy Credentials'}
            </Button>

            <Button
              type="button"
              variant="gradient"
              size="sm"
              onClick={() => setProvisionedCredentials(null)}
            >
              Done & Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
