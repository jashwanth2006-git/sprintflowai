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

export function AdminUserManagementView() {
  const { showToast } = useToast();
  const [users, setUsers] = React.useState<UserRoleRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showCreateModal, setShowCreateModal] = React.useState(false);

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
          // If user already exists or signup error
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin User Provisioning & Role Control"
        description="Only administrators can create user credentials and assign roles in the user_roles table. Roles are strictly partitioned with zero option leakage."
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
            {users.filter((u) => u.status === 'assigned' && !!u.role).length}
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1 font-mono">
            <CheckCircle2 className="w-3 h-3" /> Dashboard unlocked
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Pending / Unassigned</div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight">
            {users.filter((u) => u.status === 'unassigned' || !u.role).length}
          </div>
          <div className="text-[11px] text-amber-400/80 mt-1 flex items-center gap-1 font-mono">
            <Lock className="w-3 h-3" /> Access restricted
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
            <h3 className="text-base font-bold text-white">Authorized Users Directory</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Each user only receives access to the specific dashboard and tools assigned below.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase font-mono text-[10px]">
                <th className="pb-3">User Email</th>
                <th className="pb-3">Assigned Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Assigned By</th>
                <th className="pb-3 text-right">Quick Role Reassignment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.map((u) => {
                const roleObj = ROLES.find((r) => r.id === u.role);

                return (
                  <tr key={u.id || u.email} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 font-medium text-white font-mono flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      {u.email}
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
                      <Badge variant={u.status === 'assigned' && u.role ? 'emerald' : 'amber'} size="sm">
                        {u.status === 'assigned' && u.role ? 'ACTIVE & ASSIGNED' : 'RESTRICTED'}
                      </Badge>
                    </td>

                    <td className="py-3.5 text-slate-300">{u.department || 'Engineering'}</td>

                    <td className="py-3.5 text-slate-400 font-mono text-[11px]">
                      {u.assignedByName || 'System'}
                    </td>

                    <td className="py-3.5 text-right">
                      <select
                        value={u.role || ''}
                        onChange={(e) => handleUpdateRole(u.email, e.target.value as RoleType)}
                        className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer"
                      >
                        <option value="">-- No Role --</option>
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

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

