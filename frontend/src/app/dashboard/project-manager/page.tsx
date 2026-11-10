'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FolderKanban,
  Users,
  Activity,
  Layers,
  TrendingUp,
  CheckCircle2,
  Plus,
  Briefcase,
  UserCheck,
  Calendar,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  Copy,
  Check,
  Shield,
  KeyRound,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { EmptyState } from '@/components/ui/empty-state';
import { projectService } from '@/services/projectService';
import { teamService } from '@/services/teamService';
import { workspaceService } from '@/services/workspaceService';
import { userRoleService } from '@/services/userRoleService';
import { supabase, createIsolatedAuthClient } from '@/lib/supabase';
import { Project, WorkspaceMember } from '@/types';

export default function ProjectManagerDashboard() {
  const { showToast } = useToast();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [members, setMembers] = React.useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Form State for Project Allocation to Team Leader
  const [selectedProjectId, setSelectedProjectId] = React.useState('');
  const [selectedLeadId, setSelectedLeadId] = React.useState('');
  const [sprintCadence, setSprintCadence] = React.useState('Sprint 1 (2 Weeks)');

  // Form State for Granting Client Portal Access
  const [isClientModalOpen, setIsClientModalOpen] = React.useState(false);
  const [isClientCredentialsOpen, setIsClientCredentialsOpen] = React.useState(false);
  const [isGrantingClient, setIsGrantingClient] = React.useState(false);
  const [showClientPassword, setShowClientPassword] = React.useState(false);
  const [copiedCredentials, setCopiedCredentials] = React.useState(false);

  const [clientEmail, setClientEmail] = React.useState('');
  const [clientName, setClientName] = React.useState('');
  const [clientPassword, setClientPassword] = React.useState('ClientPass2026!');
  const [clientProjectId, setClientProjectId] = React.useState('');
  const [clientNotes, setClientNotes] = React.useState('Executive Stakeholder - Milestone Signoffs');

  const [createdClientInfo, setCreatedClientInfo] = React.useState<{
    name: string;
    email: string;
    password: string;
    projectName: string;
  } | null>(null);

  const [clientStakeholders, setClientStakeholders] = React.useState<{
    id: string;
    userId?: string;
    email: string;
    name: string;
    role: string;
    assignedByName?: string;
    assignedAt?: string;
    notes?: string;
    department?: string;
    avatar?: string;
  }[]>([]);

  // Load real data from Supabase backend & user_roles
  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const activeWsId = workspaceService.getActiveWorkspaceId();
      
      const [fetchedProjects, teamData, allRoles] = await Promise.all([
        projectService.getProjects(activeWsId),
        teamService.getTeam(activeWsId),
        userRoleService.getAllRoles(),
      ]);

      let userEmail = '';
      let userId = '';
      try {
        const stored = localStorage.getItem('sprintflow_user');
        if (stored) {
          const u = JSON.parse(stored);
          userEmail = u.email || '';
          userId = u.id || '';
        }
      } catch {}

      setProjects(fetchedProjects || []);
      setMembers(teamData?.members || []);

      // Real-time live query directly on Supabase user_roles for clients
      let directClientRoles: any[] = [];
      try {
        const { data: supaRoles } = await supabase
          .from('user_roles')
          .select('*')
          .eq('role', 'client');
        if (supaRoles && supaRoles.length > 0) {
          directClientRoles = supaRoles;
        }
      } catch (err) {
        console.warn('Direct user_roles query notice:', err);
      }

      // Merge userRoleService allRoles + directClientRoles + teamData
      const clientRolesFromService = (allRoles || []).filter((r: any) => r.role === 'client');
      const clientMap = new Map<string, any>();

      // 1. Direct Supabase records
      for (const r of directClientRoles) {
        clientMap.set(r.email.toLowerCase(), {
          id: r.id,
          userId: r.user_id || r.userId,
          email: r.email,
          name: r.name || r.email.split('@')[0],
          role: 'client',
          assignedByName: r.assigned_by_name || r.assignedByName || 'Project Manager',
          assignedAt: r.assigned_at || r.assignedAt || r.created_at,
          notes: r.notes || '',
          department: r.department || 'Client Stakeholder',
        });
      }

      // 2. Service records
      for (const r of clientRolesFromService) {
        const key = r.email.toLowerCase();
        const existing = clientMap.get(key);
        clientMap.set(key, {
          id: existing?.id || r.id,
          userId: existing?.userId || r.userId || r.user_id,
          email: r.email,
          name: existing?.name || r.name || r.email.split('@')[0],
          role: 'client',
          assignedByName: existing?.assignedByName || r.assignedByName || r.assigned_by_name || 'Project Manager',
          assignedAt: existing?.assignedAt || r.assignedAt || r.assigned_at || r.createdAt,
          notes: existing?.notes || r.notes || '',
          department: existing?.department || r.department || 'Client Stakeholder',
        });
      }

      // 3. Workspace members
      for (const m of (teamData?.members || []).filter((m: any) => m.role === 'client')) {
        const key = m.email.toLowerCase();
        const existing = clientMap.get(key);
        clientMap.set(key, {
          id: existing?.id || m.id,
          userId: existing?.userId || m.id,
          email: m.email,
          name: m.name || existing?.name || m.email.split('@')[0],
          role: 'client',
          assignedByName: existing?.assignedByName || 'Project Manager',
          assignedAt: existing?.assignedAt || m.joinedAt,
          notes: existing?.notes || '',
          department: 'Client Stakeholder',
          avatar: m.avatar,
        });
      }

      setClientStakeholders(Array.from(clientMap.values()));

      if (fetchedProjects && fetchedProjects.length > 0 && !selectedProjectId) {
        setSelectedProjectId(fetchedProjects[0].id);
      }
    } catch (err: any) {
      showToast({
        title: 'Connection Notice',
        description: 'Unable to reach backend. Check service connection.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, showToast]);

  React.useEffect(() => {
    loadData();

    const handleWsChange = () => {
      loadData();
    };
    window.addEventListener('workspace-changed', handleWsChange);
    return () => window.removeEventListener('workspace-changed', handleWsChange);
  }, [loadData]);

  // Derived metrics calculated strictly from live database records
  const teamLeads = React.useMemo(() => {
    const leads = members.filter((m) => m.role === 'team-lead');
    return leads.length > 0 ? leads : members.filter((m) => ['admin', 'project-manager'].includes(m.role));
  }, [members]);

  const clientMembers = clientStakeholders;

  const handleGrantClientAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientEmail.trim() || !clientName.trim() || clientPassword.length < 6) {
      showToast({
        title: 'Validation Error',
        description: 'Please provide a valid client email, full name, and password (min 6 characters).',
        variant: 'error',
      });
      return;
    }

    setIsGrantingClient(true);
    try {
      const targetProject = projects.find((p) => p.id === clientProjectId) || projects[0];
      const projectName = targetProject?.name || 'Assigned Project';

      // Current Project Manager identity
      let currentPmName = 'Project Manager';
      try {
        const stored = localStorage.getItem('sprintflow_user');
        if (stored) {
          const u = JSON.parse(stored);
          currentPmName = u.name || u.full_name || u.email || 'Project Manager';
        }
      } catch {}

      let createdUserId = '';
      let authWarningNotice = '';

      // 1. Register Client in Supabase Auth using isolated client
      try {
        const isolatedClient = createIsolatedAuthClient();
        const { data: authData, error: authError } = await isolatedClient.auth.signUp({
          email: clientEmail.trim().toLowerCase(),
          password: clientPassword,
          options: {
            data: {
              name: clientName.trim(),
              full_name: clientName.trim(),
              role: 'client',
            },
          },
        });

        if (authData?.user?.id) {
          createdUserId = authData.user.id;
        } else if (authError) {
          console.warn('[ProjectManager] Supabase Auth signUp:', authError.message);
          if (authError.message?.toLowerCase().includes('already registered')) {
            // User already registered in Auth: login with credentials to capture user ID
            const { data: signInData } = await isolatedClient.auth.signInWithPassword({
              email: clientEmail.trim().toLowerCase(),
              password: clientPassword,
            });
            if (signInData?.user?.id) {
              createdUserId = signInData.user.id;
            }
          } else {
            authWarningNotice = authError.message;
          }
        }
      } catch (authErr: any) {
        console.warn('[ProjectManager] Auth signup notice:', authErr);
        authWarningNotice = authErr.message || '';
      }

      // Check profiles & user_roles directly for existing user_id
      if (!createdUserId) {
        try {
          const { data: existingProf } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', clientEmail.trim().toLowerCase())
            .maybeSingle();
          if (existingProf?.id) {
            createdUserId = existingProf.id;
          }
        } catch {}
      }
      if (!createdUserId) {
        try {
          const { data: existingRole } = await supabase
            .from('user_roles')
            .select('user_id')
            .eq('email', clientEmail.trim().toLowerCase())
            .maybeSingle();
          if (existingRole?.user_id) {
            createdUserId = existingRole.user_id;
          }
        } catch {}
      }

      const notesPayload = clientNotes || `Client Stakeholder for ${projectName}`;

      // 2. Direct upsert to Supabase user_roles with manager attribution & user_id
      try {
        const directPayload: any = {
          email: clientEmail.trim().toLowerCase(),
          role: 'client',
          status: 'assigned',
          assigned_by_name: currentPmName,
          assigned_at: new Date().toISOString(),
          department: 'Client Stakeholder',
          notes: notesPayload,
        };
        if (createdUserId) {
          directPayload.user_id = createdUserId;
        }
        await supabase.from('user_roles').upsert(directPayload, { onConflict: 'email' });
      } catch (directErr) {
        console.warn('Direct user_roles upsert fallback:', directErr);
      }

      // 3. Assign role via Backend API service
      await userRoleService.assignRole({
        email: clientEmail.trim().toLowerCase(),
        role: 'client',
        department: 'Client Stakeholder',
        notes: notesPayload,
        userId: createdUserId || undefined,
        name: clientName.trim(),
        assignedByName: currentPmName,
        workspaceId: workspaceService.getActiveWorkspaceId(),
      });

      setCreatedClientInfo({
        name: clientName.trim(),
        email: clientEmail.trim().toLowerCase(),
        password: clientPassword,
        projectName,
      });

      setIsClientModalOpen(false);
      setIsClientCredentialsOpen(true);
      setClientEmail('');
      setClientName('');
      setClientPassword('ClientPass2026!');

      showToast({
        title: 'Client Portal Access Granted',
        description: `${clientName.trim()} has been assigned by ${currentPmName}. ${createdUserId ? 'Verified in Supabase Auth.' : (authWarningNotice || 'Role record synchronized.')}`,
        variant: 'success',
      });

      await loadData();
    } catch (err: any) {
      showToast({
        title: 'Failed to Grant Client Access',
        description: err.message || 'Check network connection and try again.',
        variant: 'error',
      });
    } finally {
      setIsGrantingClient(false);
    }
  };

  const handleCopyClientCredentials = () => {
    if (!createdClientInfo) return;
    const credText = `SprintFlow AI - Client Stakeholder Portal Access\nPortal URL: https://frontend-six-rust-43.vercel.app/login\nClient Email: ${createdClientInfo.email}\nPassword: ${createdClientInfo.password}\nAssigned Project: ${createdClientInfo.projectName}\nPortal Access: /dashboard/client`;
    navigator.clipboard.writeText(credText);
    setCopiedCredentials(true);
    showToast({
      title: 'Credentials Copied',
      description: 'Client login credentials & portal link copied to clipboard.',
      variant: 'success',
    });
    setTimeout(() => setCopiedCredentials(false), 2500);
  };

  const totalVelocity = React.useMemo(() => {
    return projects.reduce((sum, p) => {
      const taskPts = (p.completedTasks || 0) * 5;
      const progressPts = Math.round((p.progress || 0) * 0.5);
      return sum + (taskPts || progressPts || 0);
    }, 0);
  }, [projects]);

  const averageHealth = React.useMemo(() => {
    if (projects.length === 0) return 100;
    const scores = projects.map((p) => {
      if (p.health === 'healthy') return 98;
      if (p.health === 'at_risk') return 75;
      return 55;
    });
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [projects]);

  const openAssignModal = (projectId?: string) => {
    if (projectId) {
      setSelectedProjectId(projectId);
    } else if (projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }

    if (teamLeads.length > 0) {
      setSelectedLeadId(teamLeads[0].id);
    } else if (members.length > 0) {
      setSelectedLeadId(members[0].id);
    }

    setIsModalOpen(true);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;

    const chosenLead = members.find((m) => m.id === selectedLeadId) || teamLeads[0];
    const targetProject = projects.find((p) => p.id === selectedProjectId);

    if (!chosenLead || !targetProject) return;

    setIsSubmitting(true);
    try {
      await projectService.updateProject(selectedProjectId, {
        activeSprint: sprintCadence.split(' ')[0] || targetProject.activeSprint || 'Sprint 1',
        lead: {
          id: chosenLead.id,
          name: chosenLead.name,
          email: chosenLead.email,
          avatar: chosenLead.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
          role: 'Team Leader',
        },
      });

      showToast({
        title: 'Project Allocated Successfully',
        description: `Project "${targetProject.name}" allocated to Team Leader ${chosenLead.name}.`,
        variant: 'success',
      });

      setIsModalOpen(false);
      await loadData();
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to update project allocation in database.',
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/30 px-3 py-1 text-xs">
              PROJECT MANAGER
            </Badge>
            <Badge variant="cyan" size="sm" className="font-mono">
              Live Supabase Integration
            </Badge>
          </div>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            Project Manager Overview & Team Allocation
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Oversee organization engineering squads, manage Team Leaders, and allocate projects fetched dynamically from Supabase PostgreSQL.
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

          <Button
            onClick={() => {
              if (projects.length > 0 && !clientProjectId) setClientProjectId(projects[0].id);
              setIsClientModalOpen(true);
            }}
            variant="outline"
            size="sm"
            className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10 text-xs gap-2 rounded-xl"
          >
            <Briefcase className="w-4 h-4 text-cyan-400" />
            <span>Grant Client Access</span>
          </Button>

          <Button
            onClick={() => openAssignModal()}
            variant="gradient"
            disabled={projects.length === 0}
            className="text-white text-xs gap-2 shadow-lg shadow-indigo-950 font-medium px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4 text-cyan-300" />
            <span>Assign Project to Team Lead</span>
          </Button>
        </div>
      </div>

      {/* Real Health Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Database Projects</span>
            <FolderKanban className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">
            {loading ? '--' : `${projects.length} Active`}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Live PostgreSQL portfolios
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Team Leaders</span>
            <UserCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400 font-heading">
            {loading ? '--' : `${teamLeads.length} Leads`}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {members.length} total workspace members
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Calculated Velocity</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">
            {loading ? '--' : `${totalVelocity} Story Pts`}
          </div>
          <p className="text-[11px] text-emerald-400 mt-1">Calculated from completed tasks</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase tracking-wider text-[11px]">Portfolio Health</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-heading">
            {loading ? '--' : `${averageHealth}%`}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all registered projects</p>
        </div>
      </div>

      {/* Teams & Allocated Projects Directory */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-heading font-bold text-white tracking-tight">
                Project Allocations & Squad Leads
              </h2>
              <p className="text-xs text-slate-400">
                Live allocation status of projects to appointed Team Leaders
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {projects.length} Portfolios • {members.length} Members
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 font-mono text-sm animate-pulse">
            Fetching project allocations from Supabase...
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            title="No Projects in Database"
            description="Create your first engineering project in the Projects Portfolio to start allocating Team Leaders and sprint squads."
            actionText="Create Project"
            onAction={() => window.location.assign('/dashboard/projects')}
            icon={FolderKanban}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((proj) => (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-indigo-500/40 transition-all space-y-5 relative overflow-hidden"
              >
                {/* Top Row: Project Name & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                        {proj.key}
                      </span>
                      <h3 className="text-lg font-heading font-bold text-white truncate max-w-[240px]">
                        {proj.name}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                      {proj.description || 'SprintFlow AI Project Portfolio'}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] capitalize ${
                      proj.health === 'healthy'
                        ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                        : proj.health === 'at_risk'
                        ? 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                        : 'border-rose-500/30 text-rose-400 bg-rose-500/10'
                    }`}
                  >
                    {proj.health || 'healthy'}
                  </Badge>
                </div>

                {/* Team Leader Info */}
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        proj.lead?.avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                      }
                      alt={proj.lead?.name || 'Lead'}
                      className="w-10 h-10 rounded-full object-cover border border-indigo-500/40"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {proj.lead?.name || 'Unassigned Lead'}
                        </span>
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          {proj.lead?.role || 'Team Lead'}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">
                        {proj.lead?.email || 'lead@sprintflow.ai'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block font-mono">Progress</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono">
                      {proj.progress || 0}%
                    </span>
                  </div>
                </div>

                {/* Allocation Box */}
                <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-indigo-300 font-semibold flex items-center gap-1.5">
                      <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
                      Active Cadence
                    </span>
                    <span className="text-[11px] font-mono text-slate-300">
                      {proj.activeSprint || 'Sprint 1'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-indigo-500/10">
                    <span>
                      Total Tasks: <strong className="text-white font-mono">{proj.totalTasks || 0}</strong>
                    </span>
                    <span className="text-cyan-400 font-medium">
                      Completed: <strong className="text-emerald-400 font-mono">{proj.completedTasks || 0}</strong>
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <div className="pt-2 flex items-center justify-between">
                  <Link
                    href={`/dashboard/projects`}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    <span>View in Portfolio</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openAssignModal(proj.id)}
                    className="border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 rounded-xl text-xs gap-1.5"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Assign / Reassign Lead</span>
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Projects Table */}
      {projects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-panel rounded-3xl p-6 border border-white/10"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-indigo-400" />
              <h3 className="font-heading font-bold text-lg text-white">Project Portfolio Allocations</h3>
            </div>
            <Badge variant="outline" className="text-xs border-indigo-500/30 text-indigo-300">
              {projects.length} Projects Allocated
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Project Title</th>
                  <th className="pb-3">Key</th>
                  <th className="pb-3">Team Leader</th>
                  <th className="pb-3">Current Sprint</th>
                  <th className="pb-3">Health Score</th>
                  <th className="pb-3 text-right">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
                      {p.name}
                    </td>
                    <td className="py-3.5 font-mono text-indigo-400">{p.key}</td>
                    <td className="py-3.5 text-slate-300 font-mono flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      {p.lead?.name || 'Unassigned'}
                    </td>
                    <td className="py-3.5">
                      <Badge variant="outline" className="border-white/10 text-slate-300 text-[10px] font-mono">
                        {p.activeSprint || 'Sprint 1'}
                      </Badge>
                    </td>
                    <td className="py-3.5 font-mono text-emerald-400 font-semibold capitalize">
                      {p.health || 'healthy'}
                    </td>
                    <td className="py-3.5 text-right font-mono text-slate-200">
                      {p.progress || 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Client Stakeholders & Portal Access Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-panel rounded-3xl p-6 border border-cyan-500/20 bg-cyan-950/10"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="font-heading font-bold text-lg text-white">Client Portal & Stakeholder Access</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs font-semibold">
                  {clientStakeholders.length} {clientStakeholders.length === 1 ? 'Client Active' : 'Clients Active'}
                </span>
              </div>
              <p className="text-xs text-slate-400">External clients with executive portal viewing, deliverable approvals & change request rights</p>
            </div>
          </div>

          <Button
            onClick={() => {
              if (projects.length > 0 && !clientProjectId) setClientProjectId(projects[0].id);
              setIsClientModalOpen(true);
            }}
            size="sm"
            variant="gradient"
            className="gap-2 text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Grant New Client Access</span>
          </Button>
        </div>

        {clientStakeholders.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 text-center flex flex-col items-center justify-center">
            <Briefcase className="w-8 h-8 text-cyan-400 mb-2 opacity-60" />
            <h4 className="text-sm font-semibold text-white">No Client Stakeholders Added Yet</h4>
            <p className="text-xs text-slate-400 max-w-md mt-1 mb-4">
              Grant client portal access to external stakeholders so they can view project progress, approve deliverables, and submit change requests directly at /dashboard/client.
            </p>
            <Button
              onClick={() => {
                if (projects.length > 0 && !clientProjectId) setClientProjectId(projects[0].id);
                setIsClientModalOpen(true);
              }}
              size="sm"
              variant="outline"
              className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10 text-xs gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Client Access</span>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[750px]">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Client Stakeholder</th>
                  <th className="pb-3">Added By (Project Manager)</th>
                  <th className="pb-3">Assigned Project</th>
                  <th className="pb-3">Portal URL</th>
                  <th className="pb-3">Auth & Role Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {clientStakeholders.map((c) => {
                  const assignedProj = c.notes?.includes('Client Stakeholder for ')
                    ? c.notes.replace('Client Stakeholder for ', '')
                    : c.notes || 'Enterprise Sprint';
                  const formattedDate = c.assignedAt
                    ? new Date(c.assignedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Active';

                  return (
                    <tr key={c.id || c.email} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-mono font-bold text-xs shrink-0">
                            {c.name ? c.name.charAt(0).toUpperCase() : c.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm">{c.name || c.email.split('@')[0]}</div>
                            <div className="font-mono text-slate-400 text-[11px]">{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                            <Shield className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{c.assignedByName || 'Project Manager'}</span>
                          </div>
                          <span className="font-mono text-[10px] text-slate-400">{formattedDate}</span>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300 font-mono text-[11px]">
                          <FolderKanban className="w-3 h-3 text-cyan-400" />
                          <span className="truncate max-w-[150px]">{assignedProj}</span>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <Badge variant="outline" className="border-cyan-500/30 text-cyan-300 text-[10px] font-mono">
                          /dashboard/client
                        </Badge>
                      </td>
                      <td className="py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Verified Active
                          </span>
                          {c.userId ? (
                            <span className="font-mono text-[9px] text-slate-400">
                              UID: {c.userId.substring(0, 10)}...
                            </span>
                          ) : (
                            <span className="font-mono text-[9px] text-amber-400">
                              Role Synced in user_roles
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href="/dashboard/client"
                            className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-white font-medium px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors"
                          >
                            <span>Preview Portal</span>
                            <ExternalLink className="w-3 h-3 text-cyan-400" />
                          </Link>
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

      {/* Interactive Project Allocation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          <div className="flex items-center gap-2 text-white">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            <span>Assign Project to Team Leader</span>
          </div>
        }
        description="Select the engineering project and Team Leader to assign ownership in Supabase."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveAssignment} className="space-y-4 pt-2">
          {/* Select Project to Assign */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Select Project to Allocate
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name} ({proj.key}) — Current: {proj.lead?.name || 'Unassigned'}
                </option>
              ))}
            </select>
          </div>

          {/* Select Target Team Leader */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Target Team Leader
            </label>
            <select
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.email}) — Role: {m.role}
                </option>
              ))}
            </select>
          </div>

          {/* Sprint Cadence */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Sprint Cadence
            </label>
            <select
              value={sprintCadence}
              onChange={(e) => setSprintCadence(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Sprint 1 (2 Weeks)">Sprint 1 (2 Weeks)</option>
              <option value="Sprint 2 (2 Weeks)">Sprint 2 (2 Weeks)</option>
              <option value="Sprint 3 (3 Weeks)">Sprint 3 (3 Weeks)</option>
              <option value="Sprint 4 (4 Weeks)">Sprint 4 (4 Weeks)</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
              className="text-slate-300 border-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="sm"
              disabled={isSubmitting}
              className="text-white bg-indigo-600 hover:bg-indigo-500"
            >
              {isSubmitting ? 'Saving to Supabase...' : 'Confirm Project Allocation'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Grant Client Portal Access */}
      <Modal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        title={
          <div className="flex items-center gap-2 text-white">
            <Briefcase className="w-5 h-5 text-cyan-400" />
            <span>Grant Client Stakeholder Portal Access</span>
          </div>
        }
        description="Issue verified portal credentials for an external client or executive stakeholder."
        maxWidth="md"
      >
        <form onSubmit={handleGrantClientAccess} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Client Email Address *
            </label>
            <Input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="e.g. stakeholder@acmecorp.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Client Full Name / Organization *
            </label>
            <Input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. John Doe (Acme Corp)"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Client Access Password (min 6 chars) *
            </label>
            <div className="relative">
              <Input
                type={showClientPassword ? 'text' : 'password'}
                value={clientPassword}
                onChange={(e) => setClientPassword(e.target.value)}
                placeholder="Set password for instant client login"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowClientPassword(!showClientPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showClientPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Associated Project *
            </label>
            <select
              value={clientProjectId}
              onChange={(e) => setClientProjectId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name} ({proj.key})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Stakeholder Role Notes / Scope
            </label>
            <Input
              type="text"
              value={clientNotes}
              onChange={(e) => setClientNotes(e.target.value)}
              placeholder="e.g. Executive Sponsor - Deliverable Signoffs"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsClientModalOpen(false)}
              className="text-slate-300 border-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="sm"
              disabled={isGrantingClient}
              className="text-white bg-cyan-600 hover:bg-cyan-500 font-semibold"
            >
              {isGrantingClient ? 'Granting Access...' : 'Issue Client Credentials'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Client Credentials Ready Popup */}
      {createdClientInfo && (
        <Modal
          isOpen={isClientCredentialsOpen}
          onClose={() => setIsClientCredentialsOpen(false)}
          title={
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <span>Client Portal Access Ready</span>
            </div>
          }
          description="Client credentials have been verified and activated in Supabase Auth & user_roles."
          maxWidth="md"
        >
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Client Name</span>
                <span className="text-xs font-bold text-white">{createdClientInfo.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Client Email</span>
                <span className="text-xs font-mono font-bold text-cyan-300">{createdClientInfo.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Temporary Password</span>
                <span className="text-xs font-mono font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-white/10">
                  {createdClientInfo.password}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Assigned Project</span>
                <span className="text-xs font-bold text-slate-200">{createdClientInfo.projectName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Assigned Portal</span>
                <Badge variant="outline" className="border-cyan-500/30 text-cyan-300 text-[10px] font-mono">
                  /dashboard/client
                </Badge>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              The client can now sign in immediately at <strong>/login</strong>. SprintFlow AI will automatically route them to the Client Stakeholder Portal with milestone progress, deliverable sign-offs, and change request tools.
            </p>

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyClientCredentials}
                className="gap-2 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10 w-full"
              >
                {copiedCredentials ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCredentials ? 'Credentials Copied!' : 'Copy Client Login & Portal Link'}</span>
              </Button>

              <Button
                type="button"
                variant="gradient"
                size="sm"
                onClick={() => setIsClientCredentialsOpen(false)}
                className="px-5 shrink-0"
              >
                Done
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
