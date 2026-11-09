'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  FolderKanban,
  Activity,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Calendar,
  Building2,
  Settings,
  Archive,
  Trash2,
  Edit,
  Eye,
  Lock,
  Globe,
  Clock,
  Sparkles,
  TrendingUp,
  Target,
  Search,
  SlidersHorizontal,
  History,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Avatar } from '@/components/ui/avatar';
import { FilterBar } from '@/components/ui/filter-bar';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { ProjectDashboardModal } from './ProjectDashboardModal';
import { projectService } from '@/services/projectService';
import { workspaceService } from '@/services/workspaceService';
import { Project, Workspace, ActivityLog, ProjectStatus, ProjectVisibility } from '@/types';
import { cn } from '@/lib/utils';

export function ProjectsView() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = React.useState<'projects' | 'overview' | 'activities'>('projects');
  const [currentWorkspace, setCurrentWorkspace] = React.useState<Workspace | null>(null);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [activities, setActivities] = React.useState<ActivityLog[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [healthFilter, setHealthFilter] = React.useState<string>('all');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [editingProject, setEditingProject] = React.useState<Project | null>(null);
  const [inspectingProject, setInspectingProject] = React.useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = React.useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Form states (Create / Edit)
  const [formKey, setFormKey] = React.useState('');
  const [formName, setFormName] = React.useState('');
  const [formDesc, setFormDesc] = React.useState('');
  const [formStatus, setFormStatus] = React.useState<ProjectStatus>('active');
  const [formVisibility, setFormVisibility] = React.useState<ProjectVisibility>('team');
  const [formManagerName, setFormManagerName] = React.useState('Sarah Jenkins');
  const [formManagerEmail, setFormManagerEmail] = React.useState('pm@sprintflow.ai');
  const [formLeadName, setFormLeadName] = React.useState('Alex Rivera');
  const [formLeadEmail, setFormLeadEmail] = React.useState('lead@sprintflow.ai');
  const [formStartDate, setFormStartDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [formEndDate, setFormEndDate] = React.useState(new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]);
  const [formObjectivesText, setFormObjectivesText] = React.useState('');
  const [formTagsText, setFormTagsText] = React.useState('Agile, AI Agent');

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Load Data
  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const activeWsId = workspaceService.getActiveWorkspaceId();
      const ws = await workspaceService.getWorkspaceById(activeWsId);
      if (ws) setCurrentWorkspace(ws);

      const projs = await projectService.getProjects(activeWsId);
      setProjects(projs);

      const acts = await workspaceService.getActivities(activeWsId);
      setActivities(acts);
    } catch {
      showToast({
        title: 'Network Sync',
        description: 'Using local offline data cache.',
        variant: 'info',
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

  // Filtering
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.lead.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesHealth = healthFilter === 'all' || p.health === healthFilter;
    return matchesSearch && matchesStatus && matchesHealth;
  });

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormKey('');
    setFormName('');
    setFormDesc('');
    setFormStatus('planning');
    setFormVisibility('team');
    let currentUserName = '';
    let currentUserEmail = '';
    try {
      const stored = localStorage.getItem('sprintflow_user');
      if (stored) {
        const u = JSON.parse(stored);
        currentUserName = u.name || '';
        currentUserEmail = u.email || '';
      }
    } catch {}
    setFormManagerName('Sarah Jenkins');
    setFormManagerEmail('pm@sprintflow.ai');
    setFormLeadName('Alex Rivera');
    setFormLeadEmail('lead@sprintflow.ai');
    setFormStartDate(new Date().toISOString().split('T')[0]);
    setFormEndDate(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setFormObjectivesText('');
    setFormTagsText('Agile, AI Agent');

    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (project: Project) => {
    setEditingProject(project);
    setFormKey(project.key);
    setFormName(project.name);
    setFormDesc(project.description);
    setFormStatus(project.status);
    setFormVisibility(project.visibility || 'team');
    setFormManagerName(project.manager?.name || 'Sarah Jenkins');
    setFormManagerEmail(project.manager?.email || 'pm@sprintflow.ai');
    setFormLeadName(project.lead?.name || 'Alex Rivera');
    setFormLeadEmail(project.lead?.email || 'lead@sprintflow.ai');
    setFormStartDate(project.startDate || '2026-09-01');
    setFormEndDate(project.endDate || '2026-12-15');
    setFormObjectivesText((project.objectives || []).join('\n'));
    setFormTagsText((project.tags || []).join(', '));
  };

  // Submit Create Project
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formKey.trim()) return;

    setIsSubmitting(true);
    try {
      const objectives = formObjectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const tags = formTagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await projectService.createProject({
        key: formKey.trim().toUpperCase(),
        name: formName.trim(),
        description: formDesc.trim() || 'Autonomous AI managed agile project workspace.',
        status: formStatus,
        visibility: formVisibility,
        startDate: formStartDate,
        endDate: formEndDate,
        objectives,
        manager: {
          name: formManagerName || 'Sarah Jenkins',
          email: formManagerEmail || 'pm@sprintflow.ai',
          avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100',
          role: 'Project Manager',
        },
        lead: {
          name: formLeadName || 'Alex Rivera',
          email: formLeadEmail || 'lead@sprintflow.ai',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
          role: 'Team Leader',
        },
        tags,
      });

      setProjects([created, ...projects]);
      setIsCreateModalOpen(false);
      showToast({
        title: 'Project Initialized',
        description: `Project ${created.name} (${created.key}) is ready.`,
        variant: 'success',
      });
      loadData();
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to create project.',
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit Project
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    setIsSubmitting(true);
    try {
      const objectives = formObjectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const tags = formTagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const updated = await projectService.updateProject(editingProject.id, {
        name: formName,
        description: formDesc,
        status: formStatus,
        visibility: formVisibility,
        startDate: formStartDate,
        endDate: formEndDate,
        objectives,
        tags,
        manager: {
          name: formManagerName,
          email: formManagerEmail,
          role: 'Project Manager',
        },
        lead: {
          ...editingProject.lead,
          name: formLeadName,
          email: formLeadEmail,
          role: 'Team Leader',
        },
      });

      if (updated) {
        setProjects(projects.map((p) => (p.id === updated.id ? updated : p)));
        if (inspectingProject && inspectingProject.id === updated.id) {
          setInspectingProject(updated);
        }
      }

      setEditingProject(null);
      showToast({
        title: 'Project Updated',
        description: `Details for ${formName} saved.`,
        variant: 'success',
      });
      loadData();
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to update project.',
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Archive Project
  const handleArchiveProject = async (project: Project) => {
    try {
      const archived = await projectService.archiveProject(project.id);
      if (archived) {
        setProjects(projects.map((p) => (p.id === project.id ? archived : p)));
        if (inspectingProject && inspectingProject.id === project.id) {
          setInspectingProject(archived);
        }
      }
      showToast({
        title: 'Project Archived',
        description: `${project.name} has been archived.`,
        variant: 'info',
      });
      loadData();
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to archive project.',
        variant: 'error',
      });
    }
  };

  // Delete Project Confirmation
  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    try {
      await projectService.deleteProject(projectToDelete.id);
      setProjects(projects.filter((p) => p.id !== projectToDelete.id));
      if (inspectingProject && inspectingProject.id === projectToDelete.id) {
        setInspectingProject(null);
      }
      showToast({
        title: 'Project Deleted',
        description: `Project ${projectToDelete.name} was removed.`,
        variant: 'info',
      });
      setProjectToDelete(null);
      loadData();
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to delete project.',
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Aggregate Workspace Overview Metrics
  const activeCount = projects.filter((p) => p.status === 'active').length;
  const planningCount = projects.filter((p) => p.status === 'planning').length;
  const archivedCount = projects.filter((p) => p.status === 'archived').length;
  const atRiskCount = projects.filter((p) => p.health === 'at_risk' || p.health === 'critical').length;
  const avgProgress = projects.length > 0
    ? Math.round(projects.reduce((acc, p) => acc + (p.progress || 0), 0) / projects.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Projects & Workspace Portfolio"
        description="Comprehensive engineering portfolio management, project dashboards, milestone tracking, and cross-team autonomous orchestration."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            {currentWorkspace ? currentWorkspace.name : 'Active Workspace'}
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="gradient"
              size="sm"
              onClick={handleOpenCreate}
              className="gap-2 text-xs rounded-xl shadow-lg shadow-indigo-950"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </Button>
          </div>
        }
      />

      {/* Workspace Banner Info Strip */}
      {currentWorkspace && (
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-white/10 bg-gradient-to-r from-slate-900/90 via-indigo-950/30 to-slate-900/90 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-mono font-bold shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-base text-white">
                  {currentWorkspace.name}
                </h3>
                <Badge variant="outline" size="sm" className="text-[10px] font-mono border-indigo-500/30 text-indigo-300">
                  Cadence: {currentWorkspace.settings.defaultSprintCadence}w Sprints
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                {currentWorkspace.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-300 shrink-0">
            <div>
              <span className="text-slate-400 block text-[10px]">Owner</span>
              <span className="font-semibold text-white">{currentWorkspace.owner.name}</span>
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div>
              <span className="text-slate-400 block text-[10px]">Total Projects</span>
              <span className="font-bold text-white">{projects.length} Portfolios</span>
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div>
              <span className="text-slate-400 block text-[10px]">Members</span>
              <span className="font-bold text-cyan-400">{currentWorkspace.members.length} Engineers</span>
            </div>
          </div>
        </div>
      )}

      {/* Top View Switcher Tabs */}
      <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} variant="pill">
        <TabsList>
          <TabsTrigger value="projects" icon={FolderKanban} badge={projects.length}>
            Projects Portfolio
          </TabsTrigger>
          <TabsTrigger value="overview" icon={TrendingUp}>
            Workspace Overview &amp; Health
          </TabsTrigger>
          <TabsTrigger value="activities" icon={History} badge={activities.length}>
            Activity History &amp; Audit
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* TAB 1: PROJECTS PORTFOLIO */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          {/* Filter and Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by name, key (e.g. SFA), tech stack, or lead..."
                className="w-full h-10 pl-10 pr-4 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-slate-300 outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="all">All Statuses ({projects.length})</option>
                <option value="active">Active ({activeCount})</option>
                <option value="planning">Planning ({planningCount})</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived ({archivedCount})</option>
              </select>

              {/* Health Filter */}
              <select
                value={healthFilter}
                onChange={(e) => setHealthFilter(e.target.value)}
                className="h-10 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-slate-300 outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="all">All Health Ratings</option>
                <option value="healthy">Healthy Only</option>
                <option value="at_risk">At Risk Only</option>
                <option value="critical">Critical Only</option>
              </select>

              {(searchQuery || statusFilter !== 'all' || healthFilter !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setHealthFilter('all');
                  }}
                  className="h-10 text-xs rounded-xl"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Empty State */}
          {filteredProjects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No Projects Found"
              description="No projects match your current filters. Try adjusting your search term or initialize a new agile project."
              actionText="Create Project"
              onAction={handleOpenCreate}
            />
          ) : (
            /* Projects Grid (Responsive across full-width layout) */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProjects.map((project) => (
                <GlassCard
                  key={project.id}
                  hoverEffect
                  className="p-6 flex flex-col justify-between group border-white/10 relative"
                >
                  <div>
                    {/* Top Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-mono font-bold group-hover:scale-105 transition-transform">
                          {project.key}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading font-bold text-lg text-white group-hover:text-indigo-300 transition-colors">
                              {project.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400 font-mono">
                            <span>{project.activeSprint}</span>
                            <span>•</span>
                            <span className="capitalize">{project.visibility || 'team'}</span>
                            <span>•</span>
                            <span>{project.membersCount || project.members?.length || 4} Contributors</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Status Badge */}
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

                        {/* Health Badge */}
                        <Badge
                          variant={project.health === 'healthy' ? 'emerald' : 'amber'}
                          size="sm"
                          className="text-[10px] font-mono"
                        >
                          {project.health === 'healthy' ? (
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Healthy
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> At Risk
                            </span>
                          )}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-4 font-normal">
                      {project.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">Completion Velocity</span>
                        <span className="text-white font-bold">{project.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-400 rounded-full transition-all duration-500"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-4">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/5 bg-slate-900/60 text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer & Action Bar */}
                  <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        <span className="text-slate-400 text-[11px] truncate max-w-[150px]">
                          PM: <strong className="text-slate-200">{project.manager?.name || 'Sarah Jenkins'}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                        <span className="text-slate-400 text-[10px] truncate max-w-[150px]">
                          TL: <strong className="text-slate-300">{project.lead?.name || 'Alex Rivera'}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="default"
                        onClick={() => setInspectingProject(project)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] h-7 px-2.5 gap-1 shadow-sm"
                      >
                        <Eye className="w-3 h-3 text-cyan-300" />
                        <span>Dashboard</span>
                      </Button>

                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleOpenEdit(project)}
                        className="border-white/10 text-slate-300 hover:text-white rounded-lg text-[11px] h-7 px-2"
                        title="Edit Project"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>

                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => setProjectToDelete(project)}
                        className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg text-[11px] h-7 px-2"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: WORKSPACE OVERVIEW & HEALTH */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-5 border-white/10">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Active Projects
              </span>
              <div className="text-3xl font-extrabold text-white font-heading">
                {activeCount} / {projects.length}
              </div>
              <p className="text-[11px] text-emerald-400 mt-1 font-mono">
                {planningCount} in planning phase
              </p>
            </GlassCard>

            <GlassCard className="p-5 border-white/10">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Average Portfolio Progress
              </span>
              <div className="text-3xl font-extrabold text-white font-heading">
                {avgProgress}%
              </div>
              <p className="text-[11px] text-cyan-400 mt-1 font-mono">
                Across {projects.length} projects
              </p>
            </GlassCard>

            <GlassCard className="p-5 border-white/10">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                AI Slippage Health
              </span>
              <div className="text-3xl font-extrabold text-white font-heading">
                {atRiskCount === 0 ? 'Optimal' : `${atRiskCount} At Risk`}
              </div>
              <p className="text-[11px] text-amber-400 mt-1 font-mono">
                Continuous risk telemetry active
              </p>
            </GlassCard>

            <GlassCard className="p-5 border-white/10">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                Workspace Cadence
              </span>
              <div className="text-3xl font-extrabold text-white font-heading">
                {currentWorkspace?.settings.defaultSprintCadence || 2} Weeks
              </div>
              <p className="text-[11px] text-indigo-400 mt-1 font-mono">
                Scrum Sprint Cadence
              </p>
            </GlassCard>
          </div>

          {/* Workspace Member Roster */}
          <GlassCard className="rounded-3xl p-6 border-white/10">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-heading font-bold text-base text-white">
                  Workspace Members &amp; Capacity
                </h3>
                <p className="text-xs text-slate-400">
                  Engineers allocated across active projects in this workspace
                </p>
              </div>
              <Badge variant="cyan" size="sm" className="font-mono">
                {currentWorkspace?.members.length || 0} Members
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {currentWorkspace?.members.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center gap-3"
                >
                  <Avatar src={m.avatar} fallback={m.name} size="md" />
                  <div className="min-w-0 flex-1 text-xs">
                    <span className="font-bold text-white block truncate">{m.name}</span>
                    <span className="text-slate-400 text-[11px] truncate block">{m.title}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono text-indigo-300">
                        {m.assignedPoints} Story Pts
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {m.capacityPct}% Capacity
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB 3: WORKSPACE ACTIVITY HISTORY */}
      {activeTab === 'activities' && (
        <GlassCard className="rounded-3xl p-6 border-white/10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-heading font-bold text-lg text-white">
                Workspace Activity &amp; Audit Trail
              </h3>
              <p className="text-xs text-slate-400">
                Immutable audit log tracking project updates, team invitations, and sprint operations
              </p>
            </div>
            <span className="text-xs text-slate-400 font-mono">Real-time Telemetry</span>
          </div>

          <div className="space-y-3">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center font-mono">
                No recent activity recorded for this workspace.
              </p>
            ) : (
              activities.map((act) => (
                <div
                  key={act.id}
                  className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-3 text-xs"
                >
                  <Avatar src={act.userAvatar} fallback={act.userName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{act.userName}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{act.timestamp}</span>
                    </div>
                    <p className="text-slate-300 mt-0.5">{act.details}</p>
                    <span className="text-[10px] text-indigo-400 font-mono block mt-1">
                      Target: {act.targetType.toUpperCase()} • {act.targetName}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      )}

      {/* MODAL 1: Create Project Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Initialize New Agile Project"
        description="Configure project workspace with autonomous AI multi-agent orchestration."
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={handleCreateProject}
              disabled={!formName.trim() || !formKey.trim() || isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateProject} className="space-y-4 py-1 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1 space-y-1">
              <label className="font-semibold text-slate-200">Key *</label>
              <Input
                placeholder="e.g. SFA"
                value={formKey}
                onChange={(e) => setFormKey(e.target.value.toUpperCase())}
                maxLength={5}
                className="font-mono text-center font-bold"
                required
              />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="font-semibold text-slate-200">Project Name *</label>
              <Input
                placeholder="e.g. Realtime WebSocket Gateway"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-200">Description</label>
            <textarea
              rows={2}
              placeholder="Outline project scope, technical specifications, and milestones..."
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Project Manager Assignment */}
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/20">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-indigo-300">Project Manager</label>
              <Input
                value={formManagerName}
                onChange={(e) => setFormManagerName(e.target.value)}
                placeholder="Manager Name"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-indigo-300">Manager Email</label>
              <Input
                type="email"
                value={formManagerEmail}
                onChange={(e) => setFormManagerEmail(e.target.value)}
                placeholder="pm@sprintflow.ai"
              />
            </div>
          </div>

          {/* Team Leader Assignment */}
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-blue-300">Team Leader</label>
              <Input
                value={formLeadName}
                onChange={(e) => setFormLeadName(e.target.value)}
                placeholder="Team Lead Name"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-blue-300">Team Lead Email</label>
              <Input
                type="email"
                value={formLeadEmail}
                onChange={(e) => setFormLeadEmail(e.target.value)}
                placeholder="lead@sprintflow.ai"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Start Date</label>
              <Input
                type="date"
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Target End Date</label>
              <Input
                type="date"
                value={formEndDate}
                onChange={(e) => setFormEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Initial Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as any)}
                className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 rounded-xl h-10 px-3 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Visibility</label>
              <select
                value={formVisibility}
                onChange={(e) => setFormVisibility(e.target.value as any)}
                className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 rounded-xl h-10 px-3 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="team">Team (All workspace members)</option>
                <option value="private">Private (Restricted)</option>
                <option value="internal">Internal (Organization)</option>
                <option value="public">Public</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-200">Objectives &amp; OKRs (One per line)</label>
            <textarea
              rows={3}
              value={formObjectivesText}
              onChange={(e) => setFormObjectivesText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Edit Project Modal */}
      {editingProject && (
        <Modal
          isOpen={!!editingProject}
          onClose={() => setEditingProject(null)}
          title={`Edit Project: ${editingProject.name} (${editingProject.key})`}
          description="Update project objectives, status, manager assignment, and delivery timeline."
          maxWidth="lg"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setEditingProject(null)}>
                Cancel
              </Button>
              <Button
                variant="gradient"
                size="sm"
                onClick={handleSaveEdit}
                disabled={!formName.trim() || isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSaveEdit} className="space-y-4 py-1 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Project Name *</label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Description</label>
              <textarea
                rows={2}
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-200">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 rounded-xl h-10 px-3 text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-200">Visibility</label>
                <select
                  value={formVisibility}
                  onChange={(e) => setFormVisibility(e.target.value as any)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 rounded-xl h-10 px-3 text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value="team">Team (All workspace members)</option>
                  <option value="private">Private (Restricted)</option>
                  <option value="internal">Internal (Organization)</option>
                  <option value="public">Public</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-200">Start Date</label>
                <Input
                  type="date"
                  value={formStartDate}
                  onChange={(e) => setFormStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-200">Target End Date</label>
                <Input
                  type="date"
                  value={formEndDate}
                  onChange={(e) => setFormEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Objectives &amp; OKRs (One per line)</label>
              <textarea
                rows={3}
                value={formObjectivesText}
                onChange={(e) => setFormObjectivesText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 3: Interactive Project Dashboard Modal */}
      <ProjectDashboardModal
        project={inspectingProject}
        isOpen={!!inspectingProject}
        onClose={() => setInspectingProject(null)}
        onEdit={(p) => {
          setInspectingProject(null);
          handleOpenEdit(p);
        }}
        onArchive={(p) => {
          handleArchiveProject(p);
        }}
      />

      {/* DIALOG: Delete Project Confirmation Dialog */}
      {projectToDelete && (
        <ConfirmDialog
          isOpen={!!projectToDelete}
          onClose={() => setProjectToDelete(null)}
          onConfirm={handleConfirmDelete}
          title={`Delete Project "${projectToDelete.name}"?`}
          description="Are you sure you want to permanently delete this project? All sprint epics, user stories, and QA tests in this project will be removed."
          confirmText="Delete Project"
          variant="destructive"
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}
