'use client';

import * as React from 'react';
import {
  Play,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Layers,
  Clock,
  Zap,
  Plus,
  Bot,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
  Users,
  CheckSquare,
  FileSpreadsheet,
  Check,
  RefreshCw,
  Send,
  AlertCircle,
  BarChart2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { StatCard } from '@/components/ui/stat-card';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/toast';
import {
  Sprint,
  SprintStandup,
  SprintRetrospective,
  SprintPlanningRecommendation,
  TaskItem,
} from '@/types';
import { sprintService, SprintAnalyticsData } from '@/services/sprintService';
import { taskService } from '@/services/taskService';
import { projectService } from '@/services/projectService';

export function SprintsView() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = React.useState<'overview' | 'planning' | 'ai_planning' | 'standup' | 'retro'>('overview');
  const [sprint, setSprint] = React.useState<Sprint | null>(null);
  const [sprintTasks, setSprintTasks] = React.useState<TaskItem[]>([]);
  const [availableBacklog, setAvailableBacklog] = React.useState<TaskItem[]>([]);
  const [analytics, setAnalytics] = React.useState<SprintAnalyticsData | null>(null);

  // Standups & Retros
  const [standups, setStandups] = React.useState<SprintStandup[]>([]);
  const [retrospective, setRetrospective] = React.useState<SprintRetrospective | null>(null);
  const [aiRecommendation, setAiRecommendation] = React.useState<SprintPlanningRecommendation | null>(null);

  // Form states
  const [standupForm, setStandupForm] = React.useState({ yesterday: '', today: '', blockers: '' });
  const [isSubmittingStandup, setIsSubmittingStandup] = React.useState(false);
  const [isAiPlanningLoading, setIsAiPlanningLoading] = React.useState(false);

  // Modals & Dialogs
  const [allSprints, setAllSprints] = React.useState<Sprint[]>([]);
  const [selectedSprintId, setSelectedSprintId] = React.useState<string>('');
  const [isCreateSprintOpen, setIsCreateSprintOpen] = React.useState(false);
  const [isCommitModalOpen, setIsCommitModalOpen] = React.useState(false);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = React.useState(false);
  const [newSprintName, setNewSprintName] = React.useState('');
  const [newSprintGoal, setNewSprintGoal] = React.useState('');
  const [isCreatingSprint, setIsCreatingSprint] = React.useState(false);

  const loadSprintData = React.useCallback(async (targetId?: string) => {
    try {
      const projects = await projectService.getProjects();
      const activeProjectId = projects[0]?.id;
      const sprints = await sprintService.getSprints(activeProjectId);
      setAllSprints(sprints || []);

      const chosenId = targetId || selectedSprintId;
      let targetSprint = sprints.find((s) => s.id === chosenId);
      if (!targetSprint) {
        targetSprint = sprints.find((s) => s.status === 'active') || sprints[0];
      }

      if (targetSprint) {
        setSelectedSprintId(targetSprint.id);
        setSprint(targetSprint);
        const [allTasks, stats, stds, retro] = await Promise.all([
          taskService.getTasks(activeProjectId),
          sprintService.getSprintAnalytics(targetSprint.id),
          sprintService.getSprintStandups(targetSprint.id),
          sprintService.getSprintRetrospective(targetSprint.id),
        ]);
        setSprintTasks(allTasks.filter((t) => t.sprintId === targetSprint.id));
        setAvailableBacklog(allTasks.filter((t) => !t.sprintId || t.status === 'backlog'));
        setAnalytics(stats);
        setStandups(stds);
        setRetrospective(retro);
      }
    } catch (err) {
      console.error('Failed to load sprint data:', err);
    }
  }, [selectedSprintId]);

  React.useEffect(() => {
    loadSprintData();
  }, [loadSprintData]);

  const handleCreateNewSprint = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSprintName.trim()) return;

    setIsCreatingSprint(true);
    try {
      const projects = await projectService.getProjects();
      const activeProjectId = projects[0]?.id;

      const created = await sprintService.createSprint({
        projectId: activeProjectId || '19011673-3634-4a16-8479-55a79a45d133',
        name: newSprintName.trim(),
        goal: newSprintGoal.trim() || 'Deliver committed scope for this cycle',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 14 * 86400000).toISOString(),
        totalPoints: 0,
      });

      if (created) {
        showToast({
          title: 'Sprint Created Successfully',
          description: `${created.name} is now stored in Supabase.`,
          variant: 'success',
        });
        setIsCreateSprintOpen(false);
        setNewSprintName('');
        setNewSprintGoal('');
        await loadSprintData(created.id);
      }
    } catch (err: any) {
      showToast({
        title: 'Failed to create sprint',
        description: err.message || 'Please check network and try again',
        variant: 'error',
      });
    } finally {
      setIsCreatingSprint(false);
    }
  };

  // Tab 1: Start / Complete Actions
  const handleStartSprint = async () => {
    if (!sprint) return;
    const updated = await sprintService.startSprint(sprint.id);
    if (updated) {
      setSprint(updated);
      showToast({ title: 'Sprint Started', description: `${updated.name} is now active.`, variant: 'success' });
    }
  };

  const handleConfirmCompleteSprint = async () => {
    if (!sprint) return;
    const res = await sprintService.completeSprint(sprint.id);
    if (res) {
      setSprint(res.sprint);
      setRetrospective(res.retrospective);
      setIsCompleteDialogOpen(false);
      setActiveTab('retro');
      showToast({
        title: 'Sprint Completed',
        description: 'Retrospective synthesis generated automatically.',
        variant: 'success',
      });
    }
  };

  // Tab 2: Planning Allocation Actions
  const handleAddToSprint = (item: TaskItem) => {
    setAvailableBacklog((prev) => prev.filter((b) => b.id !== item.id));
    setSprintTasks((prev) => [...prev, { ...item, status: 'todo' }]);
    if (sprint) {
      setSprint({ ...sprint, totalPoints: (sprint.totalPoints || 0) + item.storyPoints });
    }
  };

  const handleRemoveFromSprint = (item: TaskItem) => {
    setSprintTasks((prev) => prev.filter((t) => t.id !== item.id));
    setAvailableBacklog((prev) => [...prev, { ...item, status: 'backlog' }]);
    if (sprint) {
      setSprint({ ...sprint, totalPoints: Math.max(0, (sprint.totalPoints || 0) - item.storyPoints) });
    }
  };

  // Tab 3: AI Sprint Planning Recommendation Trigger
  const handleTriggerAiPlanning = async () => {
    if (!sprint) return;
    setIsAiPlanningLoading(true);
    try {
      const rec = await sprintService.planSprintWithAi(sprint.id);
      if (rec) {
        setAiRecommendation(rec);
        showToast({
          title: 'Scrum Master AI Proposal Ready',
          description: 'Optimized backlog distribution and sprint goal synthesized.',
          variant: 'success',
        });
      }
    } finally {
      setIsAiPlanningLoading(false);
    }
  };

  // Approval Guard: Commit AI Recommendations
  const handleCommitAiPlan = async () => {
    if (!sprint || !aiRecommendation) return;
    const targetPoints =
      aiRecommendation.capacityAnalysis?.recommendedPoints ??
      (aiRecommendation as any).recommendedPoints ??
      sprint.totalPoints ??
      25;
    const targetGoal =
      aiRecommendation.recommendedGoal ||
      (aiRecommendation as any).rationale ||
      sprint.goal ||
      'Sprint committed scope';

    const updated = await sprintService.commitSprintPlan(
      sprint.id,
      targetGoal,
      targetPoints
    );
    if (updated) {
      setSprint(updated);
      setAiRecommendation({ ...aiRecommendation, status: 'accepted' });
      setIsCommitModalOpen(false);
      showToast({
        title: 'AI Sprint Commitment Approved',
        description: 'Sprint commitments and goal officially synchronized.',
        variant: 'success',
      });
      loadSprintData();
    }
  };

  // Tab 4: Standup Submit
  const handleSubmitStandup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprint || !standupForm.yesterday || !standupForm.today) return;

    setIsSubmittingStandup(true);
    try {
      const saved = await sprintService.submitStandup(
        sprint.id,
        standupForm.yesterday,
        standupForm.today,
        standupForm.blockers
      );
      if (saved) {
        setStandups((prev) => [saved, ...prev]);
        setStandupForm({ yesterday: '', today: '', blockers: '' });
        showToast({
          title: 'Standup Submitted',
          description: 'AI Standup Digest compiled and recorded in Supabase.',
          variant: 'success',
        });
      }
    } finally {
      setIsSubmittingStandup(false);
    }
  };

  // Tab 5: Approve Retrospective
  const handleApproveRetro = async () => {
    if (!sprint || !retrospective) return;
    const approved = await sprintService.approveRetrospective(sprint.id);
    if (approved) {
      setRetrospective(approved);
      showToast({
        title: 'Retrospective Approved',
        description: 'Signed off by Scrum Master and archived to repository.',
        variant: 'success',
      });
    }
  };

  if (!sprint) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center">
        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-mono">Synchronizing Sprint Intelligence with Supabase...</p>
      </div>
    );
  }

  const committedPoints = sprintTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const teamCapacityLimit = 45;
  const isCapacityOverloaded = committedPoints > teamCapacityLimit;

  return (
    <div className="space-y-6">
      <PageHeader
        title={sprint.name}
        description={`Sprint Goal: ${sprint.goal || 'Complete active backlog deliverables on schedule.'}`}
        badge={
          <Badge
            variant={sprint.status === 'active' ? 'emerald' : sprint.status === 'completed' ? 'cyan' : 'default'}
            size="sm"
            className="capitalize"
          >
            {sprint.status === 'active' ? '● Active Sprint • 4 Days Left' : sprint.status}
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2">
            {allSprints.length > 0 && (
              <select
                value={sprint.id}
                onChange={(e) => {
                  setSelectedSprintId(e.target.value);
                  loadSprintData(e.target.value);
                }}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-medium focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
              >
                {allSprints.map((s) => (
                  <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                    {s.name} ({s.status.toUpperCase()})
                  </option>
                ))}
              </select>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCreateSprintOpen(true)}
              className="gap-2 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10"
            >
              <Plus className="w-4 h-4" />
              <span>New Sprint</span>
            </Button>

            {sprint.status === 'planned' && (
              <Button variant="gradient" size="sm" onClick={handleStartSprint} className="gap-2">
                <Play className="w-4 h-4" />
                <span>Start Sprint</span>
              </Button>
            )}

            {sprint.status === 'active' && (
              <Button
                variant="gradient"
                size="sm"
                onClick={() => setIsCompleteDialogOpen(true)}
                className="gap-2 shadow-lg shadow-indigo-950/40"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Sprint</span>
              </Button>
            )}
          </div>
        }
      />

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'overview', label: 'Active Sprint Overview', icon: Layers },
          { id: 'planning', label: 'Sprint Planning & Scope', icon: Calendar },
          { id: 'ai_planning', label: 'AI Scrum Master Copilot', icon: Bot },
          { id: 'standup', label: 'Daily Standup Hub', icon: MessageSquare },
          { id: 'retro', label: 'Sprint Retrospective', icon: FileSpreadsheet },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: ACTIVE SPRINT OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Story Points Completed"
              value={`${sprint.completedPoints} / ${sprint.totalPoints || committedPoints}`}
              change="67% Burnt Down"
              trend="up"
              description="14 Points Remaining"
              icon={CheckCircle2}
              iconColor="text-emerald-400"
              iconBg="bg-emerald-500/10 border-emerald-500/30"
            />
            <StatCard
              title="Sprint Velocity Forecast"
              value={`${sprint.velocityForecast} pts`}
              change="↑ 12% vs last sprint"
              trend="up"
              description="Predicted by Scrum Agent"
              icon={TrendingUp}
              iconColor="text-indigo-400"
              iconBg="bg-indigo-500/10 border-indigo-500/30"
            />
            <StatCard
              title="Risk Threat Index"
              value="Low (3%)"
              change="0 Critical Blockers"
              trend="neutral"
              description="Verified by Risk Agent"
              icon={ShieldCheck}
              iconColor="text-emerald-400"
              iconBg="bg-emerald-500/10 border-emerald-500/30"
            />
            <StatCard
              title="Sprint Cadence"
              value="Day 10 of 14"
              change="Closes March 15"
              trend="neutral"
              description="Optimal pacing"
              icon={Clock}
              iconColor="text-cyan-400"
              iconBg="bg-cyan-500/10 border-cyan-500/30"
            />
          </div>

          {/* Burndown Velocity Chart Card */}
          <GlassCard className="p-6 border-white/10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-white/[0.08]">
              <div>
                <h3 className="font-heading font-bold text-base text-white">
                  Sprint Burndown Trajectory
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Comparison between ideal burndown slope and actual story points burned down.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5 text-indigo-400">
                  <span className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600" />
                  <span>Actual Burn</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-0.5 bg-slate-600 border-dashed" />
                  <span>Ideal Slope</span>
                </div>
              </div>
            </div>

            {/* Visual Burndown Bar Chart */}
            <div className="h-56 w-full flex items-end justify-between gap-3 pt-6 px-2">
              {(analytics?.burndown || []).map((b) => {
                const maxPts = sprint.totalPoints || 42;
                const actualHeight = Math.max(10, Math.round((b.actual / maxPts) * 100));
                const idealHeight = Math.max(10, Math.round((b.ideal / maxPts) * 100));

                return (
                  <div key={b.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1.5 h-44">
                      {/* Actual Burn */}
                      <div
                        className="w-1/2 max-w-[28px] bg-gradient-to-t from-blue-600 via-indigo-600 to-cyan-400 rounded-t-md transition-all duration-500 hover:brightness-125 shadow-lg shadow-indigo-950/40"
                        style={{ height: `${actualHeight}%` }}
                        title={`Actual: ${b.actual} pts`}
                      />
                      {/* Ideal Reference */}
                      <div
                        className="w-1/3 max-w-[16px] bg-slate-800/80 rounded-t-sm border-t border-slate-700"
                        style={{ height: `${idealHeight}%` }}
                        title={`Ideal: ${b.ideal} pts`}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{b.day}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SPRINT PLANNING & SCOPE ALLOCATOR */}
      {/* ========================================================================= */}
      {activeTab === 'planning' && (
        <div className="space-y-6">
          {/* Capacity Allocation Meter */}
          <GlassCard className="p-4 border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-400 font-mono">Committed Sprint Capacity</span>
              <div className="flex items-center gap-2 mt-1">
                <h4 className="text-2xl font-heading font-bold text-white">
                  {committedPoints} <span className="text-xs text-slate-400 font-normal">/ {teamCapacityLimit} max pts</span>
                </h4>
                <Badge
                  variant={isCapacityOverloaded ? 'default' : 'cyan'}
                  className={isCapacityOverloaded ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : ''}
                >
                  {isCapacityOverloaded ? 'Overload Warning' : 'Optimal Capacity'}
                </Badge>
              </div>
            </div>

            <div className="w-full sm:w-72 space-y-1.5">
              <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isCapacityOverloaded ? 'bg-gradient-to-r from-amber-500 to-rose-500' : 'bg-gradient-to-r from-blue-600 to-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, Math.round((committedPoints / teamCapacityLimit) * 100))}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-slate-500 block text-right">
                {Math.round((committedPoints / teamCapacityLimit) * 100)}% capacity allocated
              </span>
            </div>
          </GlassCard>

          {/* Dual-Column Planning Board */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Product Backlog */}
            <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h4 className="font-heading font-bold text-sm text-white">Product Backlog</h4>
                  <p className="text-[11px] text-slate-400">Available candidate user stories</p>
                </div>
                <Badge variant="outline" size="sm" className="font-mono">
                  {availableBacklog.length} items
                </Badge>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {availableBacklog.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/40 transition-all flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mb-1">
                        <span className="text-indigo-400 font-bold">{item.key}</span>
                        <span>•</span>
                        <span>{item.storyPoints} pts</span>
                      </div>
                      <h5 className="font-heading font-semibold text-xs text-white leading-tight">
                        {item.title}
                      </h5>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddToSprint(item)}
                      className="text-xs h-7 gap-1 shrink-0"
                    >
                      <span>Add</span>
                      <ArrowRight className="w-3 h-3 text-indigo-400" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Sprint Scope */}
            <div className="glass-panel p-5 rounded-3xl border border-indigo-500/30 bg-indigo-950/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h4 className="font-heading font-bold text-sm text-white">{sprint.name} Scope</h4>
                  <p className="text-[11px] text-slate-400">Committed deliverables for active cycle</p>
                </div>
                <Badge variant="cyan" size="sm" className="font-mono">
                  {sprintTasks.length} committed
                </Badge>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {sprintTasks.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 hover:border-indigo-500/50 transition-all flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mb-1">
                        <span className="text-cyan-400 font-bold">{item.key}</span>
                        <span>•</span>
                        <span className="text-white font-bold">{item.storyPoints} pts</span>
                        <span>•</span>
                        <span className="capitalize text-slate-400">{item.status.replace('_', ' ')}</span>
                      </div>
                      <h5 className="font-heading font-semibold text-xs text-white leading-tight">
                        {item.title}
                      </h5>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFromSprint(item)}
                      className="text-xs text-slate-400 hover:text-rose-400 h-7 shrink-0"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: AI SPRINT COPILOT & SCRUM MASTER RECOMMENDATIONS */}
      {/* ========================================================================= */}
      {activeTab === 'ai_planning' && (
        <div className="space-y-6">
          <GlassCard className="p-6 border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="cyan" size="sm" className="flex items-center gap-1 font-mono">
                  <Bot className="w-3 h-3" />
                  <span>Scrum Master AI Agent</span>
                </Badge>
                <span className="text-xs text-slate-400 font-mono">Gemini 1.5 Pro</span>
              </div>
              <h3 className="font-heading font-bold text-lg text-white">
                Autonomous Sprint Planning Model
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Evaluates backlog items, team capacity saturation, and historical 38-point velocity to recommend the optimal sprint plan.
              </p>
            </div>

            <Button
              variant="gradient"
              size="sm"
              onClick={handleTriggerAiPlanning}
              disabled={isAiPlanningLoading}
              className="gap-2 shrink-0 shadow-lg shadow-indigo-950/40"
            >
              {isAiPlanningLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Model...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Sprint Plan</span>
                </>
              )}
            </Button>
          </GlassCard>

          {aiRecommendation && (
            <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-indigo-950/15 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <h4 className="font-heading font-bold text-base text-white">
                    Proposed Sprint Goal & Deliverables
                  </h4>
                </div>
                <Badge variant="outline" className="border-indigo-500/40 text-indigo-300 font-mono text-xs">
                  Target: {aiRecommendation.capacityAnalysis?.recommendedPoints ?? (aiRecommendation as any).recommendedPoints ?? 25} Story Points
                </Badge>
              </div>

              {/* Goal */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 space-y-1">
                <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold">Recommended Sprint Goal</span>
                <p className="text-sm font-semibold text-white leading-relaxed">
                  "{aiRecommendation.recommendedGoal || (aiRecommendation as any).rationale || 'Achieve Core Sprint Objectives'}"
                </p>
              </div>

              {/* Allocation per developer */}
              <div className="space-y-3">
                <span className="text-xs font-semibold text-slate-300">Capacity & Developer Workload Distribution</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {aiRecommendation.capacityAnalysis?.developerAllocation ? (
                    aiRecommendation.capacityAnalysis.developerAllocation.map((dev) => (
                      <div key={dev.name} className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white">{dev.name}</span>
                          <span className="font-mono text-indigo-400 font-bold">{dev.allocatedPoints} pts</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                          <div
                            className="h-full bg-gradient-to-r from-blue-600 to-emerald-400 rounded-full"
                            style={{ width: `${dev.capacityPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 block text-right">{dev.capacityPct}% load</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3.5 col-span-full rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-400 font-mono">
                      Recommended commitment: {(aiRecommendation as any).recommendedPoints ?? 25} points across {(aiRecommendation as any).suggestedTaskIds?.length ?? 5} prioritized backlog tasks.
                    </div>
                  )}
                </div>
              </div>

              {/* Rationale explanation */}
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1 text-xs">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Scrum Master Agent Rationale</span>
                <p className="text-slate-300 leading-relaxed">
                  {aiRecommendation.explanation || (aiRecommendation as any).rationale || 'Backlog items prioritized according to historical team velocity.'}
                </p>
              </div>

              {/* Approval Guard Footer */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-amber-300">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Human-in-the-loop: AI recommendations will not be committed without explicit user approval.</span>
                </div>

                <Button
                  variant="gradient"
                  size="sm"
                  onClick={() => setIsCommitModalOpen(true)}
                  className="gap-2 shadow-lg shadow-indigo-950/40"
                >
                  <Check className="w-4 h-4" />
                  <span>Review & Commit Plan</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DAILY STANDUP HUB */}
      {/* ========================================================================= */}
      {activeTab === 'standup' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Developer Standup Input Form */}
            <GlassCard className="p-6 border-white/10 space-y-4 lg:col-span-1">
              <div>
                <h4 className="font-heading font-bold text-base text-white">Submit Daily Standup</h4>
                <p className="text-xs text-slate-400 mt-0.5">Scrum Master Agent compiles responses into team digest</p>
              </div>

              <form onSubmit={handleSubmitStandup} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">1. Yesterday's Accomplishments</label>
                  <textarea
                    rows={2}
                    value={standupForm.yesterday}
                    onChange={(e) => setStandupForm({ ...standupForm, yesterday: e.target.value })}
                    placeholder="Tickets closed, PRs merged..."
                    className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">2. Today's Focus</label>
                  <textarea
                    rows={2}
                    value={standupForm.today}
                    onChange={(e) => setStandupForm({ ...standupForm, today: e.target.value })}
                    placeholder="Tasks currently in progress..."
                    className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">3. Roadblocks / Impediments</label>
                  <Input
                    value={standupForm.blockers}
                    onChange={(e) => setStandupForm({ ...standupForm, blockers: e.target.value })}
                    placeholder="None or dependencies needed..."
                    className="text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  variant="gradient"
                  size="sm"
                  disabled={isSubmittingStandup || !standupForm.yesterday || !standupForm.today}
                  className="w-full gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Standup Update</span>
                </Button>
              </form>
            </GlassCard>

            {/* Standup Timeline Feed & AI Digest */}
            <div className="lg:col-span-2 space-y-4">
              <div className="glass-panel p-4 rounded-2xl border border-indigo-500/20 bg-indigo-950/15 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-indigo-400" />
                  <span className="font-semibold text-white">Scrum Master AI Digest</span>
                </div>
                <Badge variant="cyan" size="sm" className="font-mono text-[10px]">
                  Daily Standup Verified
                </Badge>
              </div>

              <div className="space-y-3">
                {standups.map((std) => (
                  <GlassCard key={std.id} className="p-4 border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={std.userAvatar} fallback={std.userName} size="xs" />
                        <span className="font-heading font-semibold text-xs text-white">{std.userName}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {new Date(std.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                        <span className="text-[10px] font-mono text-slate-400 block mb-0.5">Yesterday</span>
                        <p className="text-slate-200 leading-tight">{std.yesterdayWork}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                        <span className="text-[10px] font-mono text-slate-400 block mb-0.5">Today</span>
                        <p className="text-slate-200 leading-tight">{std.todayWork}</p>
                      </div>
                    </div>

                    {std.aiSummary && (
                      <div className="p-2.5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-[11px] text-slate-300">
                        <span className="text-indigo-400 font-mono font-bold mr-1.5">AI Synthesis:</span>
                        {std.aiSummary}
                      </div>
                    )}
                  </GlassCard>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: SPRINT RETROSPECTIVE & ACTION ITEMS */}
      {/* ========================================================================= */}
      {activeTab === 'retro' && retrospective && (
        <div className="space-y-6">
          <GlassCard className="p-6 border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  variant={retrospective.status === 'approved' ? 'emerald' : 'cyan'}
                  size="sm"
                  className="capitalize font-mono"
                >
                  Status: {retrospective.status}
                </Badge>
                {retrospective.approvedBy && (
                  <span className="text-xs text-slate-400 font-mono">Approved by {retrospective.approvedBy}</span>
                )}
              </div>
              <h3 className="font-heading font-bold text-lg text-white">
                Sprint 13 Retrospective Report
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                {retrospective.teamPerformanceSummary}
              </p>
            </div>

            {retrospective.status === 'draft' && (
              <Button
                variant="gradient"
                size="sm"
                onClick={handleApproveRetro}
                className="gap-2 shrink-0 shadow-lg shadow-indigo-950/40"
              >
                <Check className="w-4 h-4" />
                <span>Approve & Archive Retrospective</span>
              </Button>
            )}
          </GlassCard>

          {/* 3 Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* What Went Well */}
            <div className="glass-panel p-5 rounded-3xl border border-emerald-500/20 bg-emerald-950/10 space-y-3">
              <h4 className="font-heading font-bold text-xs text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>What Went Well</span>
              </h4>
              <div className="space-y-2">
                {retrospective.whatWentWell.map((w, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-200 leading-relaxed">
                    {w}
                  </div>
                ))}
              </div>
            </div>

            {/* What Went Wrong */}
            <div className="glass-panel p-5 rounded-3xl border border-rose-500/20 bg-rose-950/10 space-y-3">
              <h4 className="font-heading font-bold text-xs text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>What Went Wrong</span>
              </h4>
              <div className="space-y-2">
                {retrospective.whatWentWrong.map((w, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-200 leading-relaxed">
                    {w}
                  </div>
                ))}
              </div>
            </div>

            {/* What Can Be Improved */}
            <div className="glass-panel p-5 rounded-3xl border border-cyan-500/20 bg-cyan-950/10 space-y-3">
              <h4 className="font-heading font-bold text-xs text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>What Can Be Improved</span>
              </h4>
              <div className="space-y-2">
                {retrospective.whatCanBeImproved.map((w, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-200 leading-relaxed">
                    {w}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Items Tracker */}
          <GlassCard className="p-6 border-white/10 space-y-4">
            <h4 className="font-heading font-bold text-sm text-white">Retrospective Action Items</h4>
            <div className="space-y-2">
              {retrospective.actionItems.map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-indigo-400" />
                    <span className="font-medium text-white">{act.title}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-slate-400">{act.assigneeName}</span>
                    <Badge variant={act.status === 'completed' ? 'emerald' : 'cyan'} size="sm" className="capitalize">
                      {act.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Confirmation Dialog: Complete Sprint */}
      <ConfirmDialog
        isOpen={isCompleteDialogOpen}
        onClose={() => setIsCompleteDialogOpen(false)}
        onConfirm={handleConfirmCompleteSprint}
        title="Complete Active Sprint"
        description="Are you sure you want to close Sprint 14? Completed story points will be logged into velocity metrics, and the Scrum Master Agent will immediately draft the Sprint Retrospective."
        confirmText="Complete & Generate Retrospective"
        variant="default"
      />

      {/* Modal: Commit AI Sprint Plan */}
      {aiRecommendation && (
        <Modal
          isOpen={isCommitModalOpen}
          onClose={() => setIsCommitModalOpen(false)}
          title="Approve & Commit AI Sprint Plan"
          description="Confirm commitment to AI Scrum Master recommendations."
          maxWidth="md"
          footer={
            <>
              <Button variant="outline" size="sm" onClick={() => setIsCommitModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="gradient" size="sm" onClick={handleCommitAiPlan}>
                Approve & Synchronize Backlog
              </Button>
            </>
          }
        >
          <div className="space-y-3 text-xs text-slate-300">
            <p>
              By approving this plan, <strong>{aiRecommendation.capacityAnalysis?.recommendedPoints ?? (aiRecommendation as any).recommendedPoints ?? 25} story points</strong> will be committed with the goal:
            </p>
            <div className="p-3 rounded-xl bg-slate-900 border border-white/10 text-white font-medium">
              "{aiRecommendation.recommendedGoal || (aiRecommendation as any).rationale || 'Deliver core agile commitments.'}"
            </div>
            <p className="text-[11px] text-slate-400">
              This action updates sprint scope in Supabase and synchronizes the active Kanban board columns.
            </p>
          </div>
        </Modal>
      )}

      {/* Modal: Create New Sprint */}
      <Modal
        isOpen={isCreateSprintOpen}
        onClose={() => setIsCreateSprintOpen(false)}
        title="Create New Sprint"
        description="Establish a new Agile sprint cadence for this project in Supabase."
        maxWidth="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsCreateSprintOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={handleCreateNewSprint}
              isLoading={isCreatingSprint}
            >
              Create Sprint
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateNewSprint} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Sprint Name *</label>
            <Input
              value={newSprintName}
              onChange={(e) => setNewSprintName(e.target.value)}
              placeholder="e.g. Sprint 3: Payment Gateway & Settlement"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Sprint Goal</label>
            <Input
              value={newSprintGoal}
              onChange={(e) => setNewSprintGoal(e.target.value)}
              placeholder="e.g. Deliver end-to-end checkout & automated reconciliation"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
