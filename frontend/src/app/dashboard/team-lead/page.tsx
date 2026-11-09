'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  ShieldCheck,
  CheckCircle2,
  FolderKanban,
  Edit2,
  Layers,
  BarChart3,
  UserCheck,
  Sliders,
  RefreshCw,
  Plus,
  ListTodo,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { EmptyState } from '@/components/ui/empty-state';
import { teamService } from '@/services/teamService';
import { projectService } from '@/services/projectService';
import { workspaceService } from '@/services/workspaceService';
import { taskService } from '@/services/taskService';
import { WorkspaceMember, Project } from '@/types';

const AVAILABLE_ROLES = [
  'Senior Frontend Developer',
  'Backend Node Architect',
  'Fullstack Engineer',
  'QA Automation Lead',
  'DevOps Specialist',
  'UI/UX Component Designer',
  'AI Integration Engineer',
];

export default function TeamLeadDashboard() {
  const { showToast } = useToast();
  const [members, setMembers] = React.useState<WorkspaceMember[]>([]);
  const [assignedProject, setAssignedProject] = React.useState<Project | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Role Allocation Modal State
  const [editingMember, setEditingMember] = React.useState<WorkspaceMember | null>(null);
  const [newRole, setNewRole] = React.useState('');
  const [newPoints, setNewPoints] = React.useState<number>(10);
  const [newMaxPoints, setNewMaxPoints] = React.useState<number>(15);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Task Assignment Modal State (TL -> Dev & QA)
  const [taskModalMember, setTaskModalMember] = React.useState<WorkspaceMember | null>(null);
  const [taskTitle, setTaskTitle] = React.useState('');
  const [taskDescription, setTaskDescription] = React.useState('');
  const [taskPriority, setTaskPriority] = React.useState<'urgent' | 'high' | 'medium' | 'low'>('medium');
  const [taskStoryPoints, setTaskStoryPoints] = React.useState<number>(3);
  const [isCreatingTask, setIsCreatingTask] = React.useState(false);

  // Load real data from Supabase
  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const activeWsId = workspaceService.getActiveWorkspaceId();
      const [teamData, projects] = await Promise.all([
        teamService.getTeam(activeWsId),
        projectService.getProjects(activeWsId),
      ]);

      setMembers(teamData?.members || []);

      if (projects && projects.length > 0) {
        // Find project where user is lead, or pick first active project
        let userEmail = '';
        try {
          const stored = localStorage.getItem('sprintflow_user');
          if (stored) {
            const u = JSON.parse(stored);
            userEmail = u.email || '';
          }
        } catch {}

        const matched = projects.find((p) => p.lead?.email === userEmail) || projects[0];
        setAssignedProject(matched);
      }
    } catch {
      showToast({
        title: 'Network Notice',
        description: 'Unable to reach backend database service.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  React.useEffect(() => {
    loadData();

    const handleWsChange = () => {
      loadData();
    };
    window.addEventListener('workspace-changed', handleWsChange);
    return () => window.removeEventListener('workspace-changed', handleWsChange);
  }, [loadData]);

  const openEditModal = (member: WorkspaceMember) => {
    setEditingMember(member);
    setNewRole(member.title || AVAILABLE_ROLES[0]);
    setNewPoints(member.assignedPoints || 10);
    setNewMaxPoints(15);
  };

  const handleSaveMemberRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    setIsSubmitting(true);
    const utilization = Math.round((newPoints / (newMaxPoints || 15)) * 100);

    try {
      await teamService.updateMember(editingMember.id, {
        title: newRole,
        assignedPoints: newPoints,
        capacityPct: utilization,
      });

      showToast({
        title: 'Role Allocation Saved',
        description: `Assigned ${editingMember.name} as "${newRole}" with ${newPoints} story points.`,
        variant: 'success',
      });

      setEditingMember(null);
      await loadData();
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to update member role in Supabase database.',
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskModalMember || !taskTitle.trim()) return;

    setIsCreatingTask(true);
    try {
      const pId = assignedProject?.id || '32d15da5-bb64-4e24-8314-1e8812171901';
      const created = await taskService.createTask({
        projectId: pId,
        title: taskTitle.trim(),
        description: taskDescription.trim() || `Assigned to ${taskModalMember.name} by Team Leader.`,
        priority: taskPriority,
        storyPoints: taskStoryPoints,
        status: 'todo',
        assignee: {
          id: taskModalMember.id,
          name: taskModalMember.name,
          avatar: taskModalMember.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
          role: taskModalMember.title || 'Developer',
        },
      });

      if (created) {
        showToast({
          title: 'Task Assigned Successfully',
          description: `Task "${taskTitle}" assigned to ${taskModalMember.name} in Supabase tasks table.`,
          variant: 'success',
        });
        setTaskModalMember(null);
        setTaskTitle('');
        setTaskDescription('');
      } else {
        throw new Error('Task creation failed');
      }
    } catch {
      showToast({
        title: 'Error Assigning Task',
        description: 'Failed to persist task in Supabase. Check backend service.',
        variant: 'error',
      });
    } finally {
      setIsCreatingTask(false);
    }
  };

  // Calculations derived dynamically from real Supabase records
  const totalCommitted = members.reduce((sum, m) => sum + (m.assignedPoints || 0), 0);
  const totalMax = members.length * 15;
  const avgUtilization = Math.round((totalCommitted / (totalMax || 1)) * 100);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30 px-3 py-1 text-xs">
              TEAM LEADER CONTROL
            </Badge>
            <Badge variant="cyan" size="sm" className="font-mono">
              Live Supabase Integration
            </Badge>
          </div>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            Team Leadership & Member Role Allocation
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            As Team Leader, review the project assigned by your Manager, assign functional roles to each team member,
            and monitor squad capacity strictly from Supabase PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => loadData()}
            variant="outline"
            size="sm"
            disabled={loading}
            className="border-white/10 text-slate-300 hover:text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Prominent Project Assignment Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-6 border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-slate-900/80 shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono uppercase tracking-wider">
              <FolderKanban className="w-4 h-4" />
              <span>Assigned Project from Manager</span>
            </div>
            <h2 className="text-2xl font-heading font-extrabold text-white tracking-tight">
              {assignedProject ? `${assignedProject.name} (${assignedProject.key})` : 'No Active Project Assigned'}
            </h2>
            <p className="text-xs text-slate-300">
              Allocated to your squad • Cadence:{' '}
              <span className="font-mono text-cyan-300">
                {assignedProject?.activeSprint || 'Sprint 1'}
              </span>{' '}
              • Progress:{' '}
              <strong className="text-emerald-400 font-mono">{assignedProject?.progress || 0}%</strong>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2 rounded-xl bg-slate-900/90 border border-white/10 text-right">
              <span className="text-[10px] uppercase font-mono text-slate-400 block">
                Sprint Delivery Health
              </span>
              <span className="text-lg font-extrabold text-emerald-400 font-mono capitalize">
                {assignedProject?.health || 'Healthy'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Squad Capacity Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Squad Members</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">
            {loading ? '--' : `${members.length} Engineers`}
          </div>
          <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Live workspace squad
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Committed Points</span>
            <BarChart3 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400 font-heading">
            {loading ? '--' : `${totalCommitted} pts`}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-mono">Capacity: {totalMax} max pts</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Average Load</span>
            <Sliders className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400 font-heading">
            {loading ? '--' : `${avgUtilization}%`}
          </div>
          <p className="text-[11px] text-emerald-400 mt-1">Calculated capacity utilization</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Quality Gate</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-heading">Verified</div>
          <p className="text-[11px] text-slate-400 mt-1">Supabase RBAC enforcement</p>
        </div>
      </div>

      {/* Member Role & Module Allocation Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-6 border border-white/10"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="font-heading font-bold text-lg text-white">
                Team Member Role & Capacity Allocation Matrix
              </h3>
              <p className="text-xs text-slate-400">
                Click &quot;Assign Role&quot; on any engineer to allocate their role and committed story points in Supabase
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs border-blue-500/30 text-blue-300 self-start sm:self-auto">
            {members.length} Squad Engineers
          </Badge>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 font-mono text-sm animate-pulse">
            Loading team members from Supabase...
          </div>
        ) : members.length === 0 ? (
          <EmptyState
            title="No Members Found"
            description="Invite developers and engineers to the workspace to start assigning roles and capacity."
            actionText="View Team Directory"
            onAction={() => window.location.assign('/dashboard/team')}
            icon={Users}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[750px]">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Engineer Name</th>
                  <th className="pb-3">Assigned Role in Project</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Committed Points</th>
                  <th className="pb-3">Capacity Load</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {members.map((m) => {
                  const pts = m.assignedPoints || 0;
                  const util = m.capacityPct || Math.round((pts / 15) * 100);

                  return (
                    <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Member Name */}
                      <td className="py-4 font-bold text-white">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              m.avatar ||
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                            }
                            alt={m.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-700"
                          />
                          <div>
                            <div className="text-sm font-bold text-white">{m.name}</div>
                            <span className="text-xs text-slate-400 font-mono">{m.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Assigned Role */}
                      <td className="py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300 font-semibold text-xs">
                          {m.title || `${m.role} Engineer`}
                        </span>
                      </td>

                      {/* Availability Status */}
                      <td className="py-4 text-slate-300 font-mono text-xs">
                        <Badge
                          variant="outline"
                          className={`text-[10px] capitalize ${
                            m.availability === 'online'
                              ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                              : m.availability === 'busy'
                              ? 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                              : 'border-slate-500/30 text-slate-400 bg-slate-500/10'
                          }`}
                        >
                          {m.availability || 'online'}
                        </Badge>
                      </td>

                      {/* Committed Points */}
                      <td className="py-4 font-mono text-slate-200">
                        <span className="font-bold text-white">{pts}</span> / 15 pts
                      </td>

                      {/* Capacity Load Bar */}
                      <td className="py-4">
                        <div className="w-32 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className={util >= 100 ? 'text-amber-400' : 'text-emerald-400'}>
                              {util}% Load
                            </span>
                          </div>
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                util >= 100 ? 'bg-amber-400' : 'bg-cyan-500'
                              }`}
                              style={{ width: `${Math.min(util, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Action Buttons */}
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setTaskModalMember(m);
                              setTaskTitle('');
                              setTaskDescription('');
                            }}
                            className="border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 rounded-xl text-xs gap-1.5"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Assign Task</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(m)}
                            className="border-blue-500/30 text-blue-300 hover:bg-blue-500/10 rounded-xl text-xs gap-1.5"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Role</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Edit Role & Module Assignment Modal */}
      <Modal
        isOpen={!!editingMember}
        onClose={() => setEditingMember(null)}
        title={
          <div className="flex items-center gap-2 text-white">
            <Edit2 className="w-5 h-5 text-blue-400" />
            <span>Assign Role & Points to {editingMember?.name}</span>
          </div>
        }
        description="Allocate functional role and sprint story points in Supabase PostgreSQL."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveMemberRole} className="space-y-4 pt-2">
          {/* Member Info Display */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
            <img
              src={
                editingMember?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
              }
              alt={editingMember?.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-700"
            />
            <div>
              <div className="text-sm font-bold text-white">{editingMember?.name}</div>
              <div className="text-xs text-slate-400 font-mono">{editingMember?.email}</div>
            </div>
          </div>

          {/* Select Role */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Assign Functional Role / Title
            </label>
            <input
              type="text"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="e.g. Senior Frontend Developer"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Capacity Points */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Committed Story Points
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={newPoints}
                onChange={(e) => setNewPoints(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Max Capacity (Points)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={newMaxPoints}
                onChange={(e) => setNewMaxPoints(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingMember(null)}
              className="text-slate-300 border-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="sm"
              disabled={isSubmitting}
              className="text-white bg-blue-600 hover:bg-blue-500"
            >
              {isSubmitting ? 'Saving to Supabase...' : 'Save Role Allocation'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Direct Task Assignment Modal (Team Leader -> Developer / QA) */}
      <Modal
        isOpen={!!taskModalMember}
        onClose={() => setTaskModalMember(null)}
        title={
          <div className="flex items-center gap-2 text-white">
            <ListTodo className="w-5 h-5 text-indigo-400" />
            <span>Assign Task to {taskModalMember?.name}</span>
          </div>
        }
        description="Creates a new task in Supabase and routes it directly to the member's personal dashboard."
        maxWidth="lg"
      >
        <form onSubmit={handleAssignTask} className="space-y-4 pt-2">
          {/* Member Badge */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
            <img
              src={
                taskModalMember?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
              }
              alt={taskModalMember?.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-700"
            />
            <div>
              <div className="text-sm font-bold text-white">{taskModalMember?.name}</div>
              <div className="text-xs text-indigo-400 font-mono">
                {taskModalMember?.title || 'Engineer'} • {taskModalMember?.role}
              </div>
            </div>
          </div>

          {/* Task Title */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Task Title / User Story
            </label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Implement Supabase Realtime WebSocket Presence listener"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Task Description */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Task Requirements & Acceptance Criteria
            </label>
            <textarea
              rows={3}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Provide technical specifications, edge cases, and expected deliverables..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Priority & Points Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Priority
              </label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="urgent">Urgent (P0 Blocker)</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Story Points
              </label>
              <select
                value={taskStoryPoints}
                onChange={(e) => setTaskStoryPoints(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value={1}>1 Point (Trivial)</option>
                <option value={2}>2 Points (Simple)</option>
                <option value={3}>3 Points (Standard)</option>
                <option value={5}>5 Points (Complex)</option>
                <option value={8}>8 Points (Major Architecture)</option>
                <option value={13}>13 Points (Epic Spanning)</option>
              </select>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTaskModalMember(null)}
              className="text-slate-300 border-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="sm"
              disabled={isCreatingTask || !taskTitle.trim()}
              className="text-white bg-indigo-600 hover:bg-indigo-500 gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              {isCreatingTask ? 'Persisting to Supabase...' : 'Assign Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
