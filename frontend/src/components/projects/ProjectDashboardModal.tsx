'use client';

import * as React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Layers,
  Calendar,
  Sparkles,
  TrendingUp,
  Activity,
  Archive,
  Target,
  Edit,
  Shield,
  Bot,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Project } from '@/types';
import { projectService } from '@/services/projectService';
import { cn } from '@/lib/utils';

export interface ProjectDashboardModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (project: Project) => void;
  onArchive: (project: Project) => void;
}

export function ProjectDashboardModal({
  project,
  isOpen,
  onClose,
  onEdit,
  onArchive,
}: ProjectDashboardModalProps) {
  const [liveData, setLiveData] = React.useState<any>(null);
  const [loadingLive, setLoadingLive] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && project?.id) {
      setLoadingLive(true);
      projectService
        .getProjectDashboard(project.id)
        .then((data) => {
          if (data) setLiveData(data);
        })
        .catch(() => {})
        .finally(() => setLoadingLive(false));
    }
  }, [isOpen, project?.id]);

  if (!project) return null;

  const metrics = liveData?.metrics;
  const totalTasks = metrics?.totalTasks ?? (project.totalTasks || 0);
  const completedTasks = metrics?.completedTasks ?? (project.completedTasks || 0);
  const pendingTasks = metrics?.pendingTasks ?? (project.pendingTasks || 0);
  const overdueTasks = metrics?.overdueTasks ?? (project.overdueTasks || 0);
  const completionPct = metrics?.completionPct ?? (project.progress || 0);

  const upcomingDeadlines =
    liveData?.upcomingDeadlines && liveData.upcomingDeadlines.length > 0
      ? liveData.upcomingDeadlines
      : [
          {
            id: 'd-1',
            title: `${project.activeSprint || 'Sprint 1'} Retrospective & Production Rollout`,
            date: project.endDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
            urgency: 'high',
            tag: 'Milestone',
          },
        ];

  const objectives = project.objectives && project.objectives.length > 0
    ? project.objectives
    : [
        'Deploy autonomous LangGraph multi-agent pipeline',
        'Achieve 98% test coverage with automated QA synthesis',
        'Stream real-time task modifications to connected dashboard clients',
      ];

  const members = project.members && project.members.length > 0
    ? project.members
    : [
        {
          id: 'm-1',
          name: project.lead.name,
          email: project.lead.email || 'lead@sprintflow.ai',
          avatar: project.lead.avatar,
          role: project.lead.role,
          projectRole: 'lead' as const,
          assignedPoints: 0,
        },
      ];


  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center font-mono font-bold text-indigo-300 text-xs">
            {project.key}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-bold font-heading text-lg leading-tight">
                {project.name}
              </span>
              <Badge
                variant={
                  project.status === 'active'
                    ? 'emerald'
                    : project.status === 'planning'
                    ? 'cyan'
                    : project.status === 'archived'
                    ? 'secondary'
                    : 'amber'
                }
                size="sm"
                className="capitalize text-[10px] font-mono"
              >
                {project.status}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Active Sprint: <span className="text-slate-200">{project.activeSprint}</span> • Visibility: <span className="text-indigo-400 capitalize">{project.visibility || 'team'}</span>
            </p>
          </div>
        </div>
      }
      description={project.description}
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {project.status !== 'archived' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onArchive(project)}
                className="text-amber-400 border-amber-500/30 hover:bg-amber-500/10 text-xs gap-1.5"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive Project</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(project)}
              className="text-slate-200 border-white/10 hover:bg-white/[0.08] text-xs gap-1.5"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </Button>
          </div>

          <Button variant="default" size="sm" onClick={onClose} className="bg-indigo-600 hover:bg-indigo-500 text-xs">
            Close Overview
          </Button>
        </div>
      }
    >
      <div className="space-y-6 py-2 text-xs">
        {/* KPI Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/5 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Total Work Items
            </span>
            <div className="font-heading font-black text-2xl text-white">
              {totalTasks}
            </div>
            <span className="text-[10px] text-slate-400">across 4 active epics</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-1">
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Completed
            </span>
            <div className="font-heading font-black text-2xl text-emerald-400">
              {completedTasks}
            </div>
            <span className="text-[10px] text-emerald-300/80 font-mono">
              {completionPct}% Sprint Velocity
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-1">
            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block flex items-center gap-1">
              <Clock className="w-3 h-3" /> In Progress
            </span>
            <div className="font-heading font-black text-2xl text-indigo-300">
              {pendingTasks}
            </div>
            <span className="text-[10px] text-indigo-300/80 font-mono">
              Assigned to devs
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/20 space-y-1">
            <span className="text-[10px] font-mono text-rose-400 uppercase tracking-wider block flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Blocked / Overdue
            </span>
            <div className="font-heading font-black text-2xl text-rose-400">
              {overdueTasks}
            </div>
            <span className="text-[10px] text-rose-300/80 font-mono">
              AI Risk Flagged
            </span>
          </div>
        </div>

        {/* Task Completion Progress Bar with Visual Breakdown */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-slate-300 flex items-center gap-1.5 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              Sprint Target Completion
            </span>
            <span className="text-white font-bold">{completionPct}% Target Reached</span>
          </div>

          {/* Segmented Multi-Color Progress Bar */}
          <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden flex border border-white/5">
            <div
              className="bg-emerald-400 h-full transition-all duration-500"
              style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
              title={`Completed: ${completedTasks}`}
            />
            <div
              className="bg-indigo-500 h-full transition-all duration-500"
              style={{ width: `${totalTasks > 0 ? (pendingTasks / totalTasks) * 100 : 0}%` }}
              title={`In Progress: ${pendingTasks}`}
            />
            <div
              className="bg-rose-500 h-full transition-all duration-500"
              style={{ width: `${totalTasks > 0 ? (overdueTasks / totalTasks) * 100 : 0}%` }}
              title={`Overdue: ${overdueTasks}`}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> {completedTasks} Done
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500" /> {pendingTasks} In Progress
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> {overdueTasks} Blocked
            </span>
          </div>
        </div>

        {/* Two-Column Grid: Objectives & Upcoming Milestones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Project Objectives / OKRs */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-white text-xs flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                Project Objectives &amp; Key Results
              </span>
              <span className="text-[10px] font-mono text-slate-400">{objectives.length} Target Goals</span>
            </div>

            <div className="space-y-2">
              {objectives.map((obj, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                  <div className="w-4 h-4 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-mono text-[9px] shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <span className="leading-snug">{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Deadlines & Sprints */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-white text-xs flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                Upcoming Milestones &amp; Deadlines
              </span>
              <span className="text-[10px] font-mono text-slate-400">Sprint Cadence</span>
            </div>

            <div className="space-y-2">
              {upcomingDeadlines.map((dl: any) => (
                <div
                  key={dl.id}
                  className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-white font-medium text-[11px] block truncate">{dl.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Due: {dl.date}</span>
                  </div>
                  <Badge
                    variant={dl.urgency === 'high' ? 'destructive' : dl.urgency === 'medium' ? 'amber' : 'outline'}
                    size="sm"
                    className="font-mono text-[9px] shrink-0"
                  >
                    {dl.tag}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Team Members Allocation */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-heading font-bold text-white text-xs flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              Project Members &amp; Capacity
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Lead: {project.lead.name}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {members.map((m) => (
              <div
                key={m.id}
                className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-center gap-2.5"
              >
                <Avatar src={m.avatar} fallback={m.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <span className="font-bold text-white text-[11px] block truncate">{m.name}</span>
                  <span className="text-[10px] text-slate-400 truncate block">{m.role}</span>
                  <span className="text-[9px] font-mono text-indigo-300 block">
                    {m.assignedPoints} Story Pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

