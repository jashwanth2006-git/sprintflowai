'use client';

import * as React from 'react';
import {
  Users,
  UserPlus,
  Shield,
  CheckCircle2,
  Zap,
  Search,
  Filter,
  AlertTriangle,
  Mail,
  Lock,
  MoreVertical,
  Edit2,
  Trash2,
  Activity,
  Layers,
  Check,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Avatar } from '@/components/ui/avatar';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import { teamService } from '@/services/teamService';
import { workspaceService } from '@/services/workspaceService';
import { WorkspaceMember, RoleType } from '@/types';
import { ROLES } from '@/components/dashboard/layout/RoleSwitcher';

const AVAILABLE_PERMISSIONS = [
  { id: 'manage_projects', label: 'Manage Projects & Sprints' },
  { id: 'create_tasks', label: 'Create & Assign Tasks' },
  { id: 'code_review', label: 'Code Review & PR Approvals' },
  { id: 'deploy_code', label: 'Trigger Production Deployments' },
  { id: 'sprint_estimation', label: 'Story Point Estimation' },
  { id: 'risk_assessment', label: 'AI Risk Threat Auditing' },
];

export function TeamView() {
  const { showToast } = useToast();

  const [members, setMembers] = React.useState<WorkspaceMember[]>([]);
  const [stats, setStats] = React.useState({
    totalMembers: 0,
    totalAssignedPoints: 0,
    averageCapacity: 0,
    onlineCount: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = React.useState<string>('all');

  // Modals state
  const [isInviteOpen, setIsInviteOpen] = React.useState(false);
  const [editingMember, setEditingMember] = React.useState<WorkspaceMember | null>(null);
  const [memberToDelete, setMemberToDelete] = React.useState<WorkspaceMember | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Invite form state
  const [inviteForm, setInviteForm] = React.useState<{
    name: string;
    email: string;
    role: RoleType;
    title: string;
    permissions: string[];
  }>({
    name: '',
    email: '',
    role: 'developer',
    title: '',
    permissions: ['create_tasks', 'code_review'],
  });

  // Current user role for RBAC
  const [currentUserRole, setCurrentUserRole] = React.useState<string>('admin');

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('sprintflow_user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u.role) setCurrentUserRole(u.role);
      }
    } catch {
      // fallback to admin
    }
  }, []);

  const canManageTeam = ['admin', 'project-manager', 'team-lead'].includes(currentUserRole);

  const fetchTeamData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await teamService.getTeam();
      setMembers(data.members || []);
      setStats({
        totalMembers: data.totalMembers || 0,
        totalAssignedPoints: data.totalAssignedPoints || 0,
        averageCapacity: data.averageCapacity || 0,
        onlineCount: data.onlineCount || 0,
      });
    } catch (err) {
      console.error('Failed to load team data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchTeamData();

    const handleWorkspaceChange = () => {
      fetchTeamData();
    };

    window.addEventListener('workspace-changed', handleWorkspaceChange);
    return () => window.removeEventListener('workspace-changed', handleWorkspaceChange);
  }, [fetchTeamData]);

  // Handle Invite Form Submission
  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) {
      showToast({
        title: 'Validation Error',
        description: 'Please provide both member name and work email.',
        variant: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await teamService.inviteMember({
        name: inviteForm.name.trim(),
        email: inviteForm.email.trim(),
        role: inviteForm.role,
        title: inviteForm.title.trim() || `${inviteForm.role.replace('-', ' ')} Engineer`,
        permissions: inviteForm.permissions,
      });

      showToast({
        title: 'Invitation Sent',
        description: `${inviteForm.name} was added to the workspace.`,
        variant: 'success',
      });

      setIsInviteOpen(false);
      setInviteForm({
        name: '',
        email: '',
        role: 'developer',
        title: '',
        permissions: ['create_tasks', 'code_review'],
      });
      await fetchTeamData();
    } catch (err) {
      showToast({
        title: 'Invite Failed',
        description: 'Could not send invitation. Please try again.',
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit Member Submission
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    setIsSubmitting(true);
    try {
      await teamService.updateMember(editingMember.id, {
        role: editingMember.role,
        title: editingMember.title,
        capacityPct: editingMember.capacityPct,
        assignedPoints: editingMember.assignedPoints,
        permissions: editingMember.permissions,
        availability: editingMember.availability,
      });

      showToast({
        title: 'Member Profile Updated',
        description: `Updated permissions and role for ${editingMember.name}.`,
        variant: 'success',
      });

      setEditingMember(null);
      await fetchTeamData();
    } catch (err) {
      showToast({
        title: 'Update Failed',
        description: 'Unable to update member details.',
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Remove Member
  const handleConfirmDelete = async () => {
    if (!memberToDelete) return;
    setIsDeleting(true);
    try {
      await teamService.removeMember(memberToDelete.id);
      showToast({
        title: 'Member Removed',
        description: `${memberToDelete.name} has been removed from this workspace.`,
        variant: 'success',
      });
      setMemberToDelete(null);
      await fetchTeamData();
    } catch (err) {
      showToast({
        title: 'Removal Failed',
        description: 'Could not remove member. Please check permissions.',
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter members
  const filteredMembers = React.useMemo(() => {
    return members.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.title.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === 'all' || member.role === roleFilter;
      const matchesAvailability =
        availabilityFilter === 'all' || member.availability === availabilityFilter;

      return matchesSearch && matchesRole && matchesAvailability;
    });
  }, [members, searchQuery, roleFilter, availabilityFilter]);

  const getRoleBadgeStyle = (role: string) => {
    const found = ROLES.find((r) => r.id === role);
    return found ? found.color : 'text-slate-300 bg-slate-500/10 border-slate-500/30';
  };

  const getAvailabilityBadge = (status: WorkspaceMember['availability']) => {
    switch (status) {
      case 'online':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </span>
        );
      case 'busy':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            In Sprint Flow
          </span>
        );
      case 'away':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            Away
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-500/10 border border-slate-500/30 text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            Offline
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Engineering Team & Capacity"
        description="Monitor sprint story point allocation, real-time workload balancing, and engineer capacity across active projects."
        badge={
          <Badge variant="cyan" size="sm">
            {stats.totalMembers} Workspace Members
          </Badge>
        }
        actions={
          <Button
            variant="gradient"
            size="sm"
            onClick={() => setIsInviteOpen(true)}
            disabled={!canManageTeam}
            className="gap-2 shadow-lg shadow-indigo-950/40"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Member</span>
          </Button>
        }
      />

      {/* RBAC Notice if user does not have management permissions */}
      {!canManageTeam && (
        <div className="glass-panel p-3.5 rounded-2xl border border-amber-500/20 bg-amber-500/5 flex items-center gap-3 text-xs text-amber-300">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            You are viewing this team with <strong>{currentUserRole}</strong> permissions. Role elevation to <strong>Team Lead</strong>, <strong>Project Manager</strong>, or <strong>Admin</strong> is required to invite or modify engineer allocations.
          </span>
        </div>
      )}

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Total Members</p>
            <h4 className="text-2xl font-heading font-bold text-white mt-1">
              {stats.totalMembers}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Across active workspace</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </GlassCard>

        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Online / Active</p>
            <h4 className="text-2xl font-heading font-bold text-emerald-400 mt-1">
              {stats.onlineCount}
            </h4>
            <p className="text-[11px] text-emerald-500/80 mt-0.5">Available for reviews</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
        </GlassCard>

        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Avg Team Capacity</p>
            <h4
              className={`text-2xl font-heading font-bold mt-1 ${
                stats.averageCapacity > 85 ? 'text-amber-400' : 'text-cyan-400'
              }`}
            >
              {stats.averageCapacity}%
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {stats.averageCapacity > 85 ? 'High load detected' : 'Optimal sprint velocity'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Zap className="w-5 h-5" />
          </div>
        </GlassCard>

        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Assigned Points</p>
            <h4 className="text-2xl font-heading font-bold text-white mt-1">
              {stats.totalAssignedPoints} <span className="text-xs font-normal text-slate-400 font-mono">pts</span>
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Active sprint backlog</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Layers className="w-5 h-5" />
          </div>
        </GlassCard>
      </div>

      {/* Filter and Search Bar */}
      <GlassCard className="p-4 border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by name, role, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400 font-medium">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Roles ({members.length})</option>
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Availability:</span>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="online">Online</option>
              <option value="busy">In Sprint Flow</option>
              <option value="away">Away</option>
              <option value="offline">Offline</option>
            </select>
          </div>

          {(searchQuery || roleFilter !== 'all' || availabilityFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setRoleFilter('all');
                setAvailabilityFilter('all');
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Reset
            </Button>
          )}
        </div>
      </GlassCard>

      {/* Team Member Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-64 rounded-3xl glass-panel border border-white/5 animate-pulse p-6"
            />
          ))}
        </div>
      ) : filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Team Members Found"
          description={
            searchQuery || roleFilter !== 'all' || availabilityFilter !== 'all'
              ? 'No members match the selected search or filter criteria.'
              : 'Start by inviting team members to collaborate on projects in this workspace.'
          }
          actionText={canManageTeam ? 'Invite Member' : undefined}
          onAction={() => setIsInviteOpen(true)}
          secondaryActionText={
            searchQuery || roleFilter !== 'all' || availabilityFilter !== 'all'
              ? 'Clear Filters'
              : undefined
          }
          onSecondaryAction={() => {
            setSearchQuery('');
            setRoleFilter('all');
            setAvailabilityFilter('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredMembers.map((member) => (
            <GlassCard
              key={member.id}
              hoverEffect
              className="p-6 flex flex-col justify-between border-white/10 group relative"
            >
              <div>
                {/* Header row with Avatar & Quick Actions */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={member.avatar}
                      fallback={member.name}
                      status={member.availability}
                      size="md"
                    />
                    <div className="overflow-hidden">
                      <h4 className="font-heading font-bold text-sm text-white truncate">
                        {member.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-mono truncate">
                        {member.title || member.role}
                      </p>
                    </div>
                  </div>

                  {canManageTeam && (
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => setEditingMember(member)}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                        title="Edit Role & Permissions"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMemberToDelete(member)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Badges Row: Role and Availability */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-mono capitalize ${getRoleBadgeStyle(
                      member.role
                    )}`}
                  >
                    {member.role.replace('-', ' ')}
                  </span>
                  {getAvailabilityBadge(member.availability)}
                </div>

                {/* Email */}
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4 font-mono truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{member.email}</span>
                </div>

                {/* Workload Capacity Bar */}
                <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Sprint Capacity</span>
                    <span
                      className={
                        member.capacityPct > 85
                          ? 'text-rose-400 font-bold'
                          : member.capacityPct > 70
                          ? 'text-amber-400 font-bold'
                          : 'text-emerald-400 font-bold'
                      }
                    >
                      {member.capacityPct}%
                      {member.capacityPct > 85 && ' (High)'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        member.capacityPct > 85
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                          : member.capacityPct > 70
                          ? 'bg-gradient-to-r from-indigo-500 to-amber-400'
                          : 'bg-gradient-to-r from-blue-600 to-emerald-400'
                      }`}
                      style={{ width: `${Math.min(member.capacityPct, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Assigned Points */}
                <div className="pt-3 mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Assigned Points</span>
                  <span className="font-heading font-bold text-white">
                    {member.assignedPoints} pts
                  </span>
                </div>

                {/* Permissions Preview */}
                {member.permissions && member.permissions.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-white/[0.06] flex flex-wrap gap-1">
                    {member.permissions.slice(0, 3).map((perm) => (
                      <span
                        key={perm}
                        className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/5 border border-white/10 text-slate-300"
                      >
                        {perm.replace('_', ' ')}
                      </span>
                    ))}
                    {member.permissions.length > 3 && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/5 text-slate-500">
                        +{member.permissions.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {canManageTeam && (
                <div className="pt-4 border-t border-white/[0.06] mt-4 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs h-7 gap-1.5"
                    onClick={() => setEditingMember(member)}
                  >
                    <Edit2 className="w-3 h-3 text-indigo-400" />
                    <span>Edit Permissions</span>
                  </Button>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      {/* Invite Member Modal */}
      <Modal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        title="Invite Team Member"
        description="Add an engineer, manager, or client stakeholder to this workspace."
        maxWidth="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsInviteOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={handleInviteSubmit}
              disabled={!inviteForm.name.trim() || !inviteForm.email.trim() || isSubmitting}
              isLoading={isSubmitting}
            >
              Send Workspace Invite
            </Button>
          </>
        }
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">
              Full Name <span className="text-rose-400">*</span>
            </label>
            <Input
              placeholder="e.g. Jordan Lee"
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">
              Work Email <span className="text-rose-400">*</span>
            </label>
            <Input
              type="email"
              placeholder="jordan@company.com"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Workspace Role</label>
              <select
                value={inviteForm.role}
                onChange={(e) =>
                  setInviteForm({ ...inviteForm, role: e.target.value as RoleType })
                }
                className="w-full h-9 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Job Title</label>
              <Input
                placeholder="e.g. Senior Backend Engineer"
                value={inviteForm.title}
                onChange={(e) => setInviteForm({ ...inviteForm, title: e.target.value })}
              />
            </div>
          </div>

          {/* Granular Permissions */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
              <span>Granular Member Permissions</span>
              <span className="text-[11px] text-slate-500 font-mono">
                {inviteForm.permissions.length} selected
              </span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AVAILABLE_PERMISSIONS.map((perm) => {
                const isChecked = inviteForm.permissions.includes(perm.id);
                return (
                  <button
                    key={perm.id}
                    type="button"
                    onClick={() => {
                      const newPerms = isChecked
                        ? inviteForm.permissions.filter((p) => p !== perm.id)
                        : [...inviteForm.permissions, perm.id];
                      setInviteForm({ ...inviteForm, permissions: newPerms });
                    }}
                    className={`flex items-center gap-2.5 p-2 rounded-xl text-left border text-xs transition-colors cursor-pointer ${
                      isChecked
                        ? 'bg-indigo-600/15 border-indigo-500/40 text-indigo-200'
                        : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        isChecked
                          ? 'bg-indigo-500 border-indigo-500 text-white'
                          : 'border-white/20'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3" />}
                    </div>
                    <span className="text-[11px] leading-tight">{perm.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit Member Modal */}
      {editingMember && (
        <Modal
          isOpen={!!editingMember}
          onClose={() => setEditingMember(null)}
          title={`Edit Member: ${editingMember.name}`}
          description="Update workspace role, sprint point commitments, and access permissions."
          maxWidth="md"
          footer={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingMember(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="gradient"
                size="sm"
                onClick={handleEditSubmit}
                isLoading={isSubmitting}
              >
                Save Changes
              </Button>
            </>
          }
        >
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Workspace Role</label>
                <select
                  value={editingMember.role}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      role: e.target.value as RoleType,
                    })
                  }
                  className="w-full h-9 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Availability Status</label>
                <select
                  value={editingMember.availability}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      availability: e.target.value as WorkspaceMember['availability'],
                    })
                  }
                  className="w-full h-9 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="online">Online</option>
                  <option value="busy">In Sprint Flow (Busy)</option>
                  <option value="away">Away</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Job Title</label>
              <Input
                value={editingMember.title}
                onChange={(e) =>
                  setEditingMember({ ...editingMember, title: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  Assigned Points (pts)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={editingMember.assignedPoints || 0}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      assignedPoints: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  Sprint Capacity (%): {editingMember.capacityPct}%
                </label>
                <Input
                  type="range"
                  min="0"
                  max="100"
                  value={editingMember.capacityPct || 0}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      capacityPct: parseInt(e.target.value) || 0,
                    })
                  }
                  className="cursor-pointer"
                />
              </div>
            </div>

            {/* Granular Permissions */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>Granular Permissions</span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {(editingMember.permissions || []).length} active
                </span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AVAILABLE_PERMISSIONS.map((perm) => {
                  const currentPerms = editingMember.permissions || [];
                  const isChecked = currentPerms.includes(perm.id);
                  return (
                    <button
                      key={perm.id}
                      type="button"
                      onClick={() => {
                        const newPerms = isChecked
                          ? currentPerms.filter((p) => p !== perm.id)
                          : [...currentPerms, perm.id];
                        setEditingMember({ ...editingMember, permissions: newPerms });
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded-xl text-left border text-xs transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-indigo-600/15 border-indigo-500/40 text-indigo-200'
                          : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                          isChecked
                            ? 'bg-indigo-500 border-indigo-500 text-white'
                            : 'border-white/20'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                      <span className="text-[11px] leading-tight">{perm.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete / Remove Member Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!memberToDelete}
        onClose={() => setMemberToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Team Member"
        description={`Are you sure you want to remove ${memberToDelete?.name} from this workspace? They will lose access to all associated projects, tasks, and sprint boards.`}
        confirmText="Remove Member"
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
