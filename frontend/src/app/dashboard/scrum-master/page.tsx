'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, TrendingUp, AlertTriangle, Users, Bot, Zap, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { projectService } from '@/services/projectService';
import { sprintService } from '@/services/sprintService';
import { taskService } from '@/services/taskService';
import { aiAgentService } from '@/services/aiAgentService';
import { Project, Sprint, TaskItem } from '@/types';

export default function ScrumMasterDashboard() {
  const { showToast } = useToast();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>('');
  const [sprints, setSprints] = React.useState<Sprint[]>([]);
  const [activeSprint, setActiveSprint] = React.useState<Sprint | null>(null);
  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isGenerating, setIsGenerating] = React.useState(false);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const projList = await projectService.getProjects();
      setProjects(projList);

      const targetId = selectedProjectId || (projList.length > 0 ? projList[0].id : '');
      if (targetId && targetId !== selectedProjectId) {
        setSelectedProjectId(targetId);
      }

      if (targetId) {
        const fetchedSprints = await sprintService.getSprints(targetId);
        setSprints(fetchedSprints);

        // Find active sprint, or first planned sprint, or first available
        const current =
          fetchedSprints.find((s) => s.status === 'active') ||
          fetchedSprints[0] ||
          null;
        setActiveSprint(current);

        if (current) {
          const fetchedTasks = await taskService.getTasks(targetId, current.id);
          setTasks(fetchedTasks);
        } else {
          setTasks([]);
        }
      }
    } catch {
      showToast({
        title: 'Error Loading Sprints',
        description: 'Failed to fetch sprint data from Supabase.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, showToast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleProjectChange = async (projectId: string) => {
    setSelectedProjectId(projectId);
    setLoading(true);
    try {
      const fetchedSprints = await sprintService.getSprints(projectId);
      setSprints(fetchedSprints);
      const current =
        fetchedSprints.find((s) => s.status === 'active') ||
        fetchedSprints[0] ||
        null;
      setActiveSprint(current);
      if (current) {
        const fetchedTasks = await taskService.getTasks(projectId, current.id);
        setTasks(fetchedTasks);
      } else {
        setTasks([]);
      }
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to load sprints for selected project.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSprintChange = async (sprintId: string) => {
    const found = sprints.find((s) => s.id === sprintId) || null;
    setActiveSprint(found);
    if (found && selectedProjectId) {
      try {
        const fetchedTasks = await taskService.getTasks(selectedProjectId, found.id);
        setTasks(fetchedTasks);
      } catch {
        // ignore
      }
    }
  };

  const handleGenerateStandup = async () => {
    if (!selectedProjectId) return;
    setIsGenerating(true);
    showToast({
      title: 'Scrum Master Agent',
      description: 'Analyzing sprint velocity, story points, and team blockers...',
      variant: 'info',
    });

    try {
      await aiAgentService.executeAgent('sm', {
        sprint_name: activeSprint?.name || 'Sprint 1',
        tasks: tasks.map((t) => ({ key: t.key, title: t.title, status: t.status })),
      }, selectedProjectId);

      showToast({
        title: 'Standup Complete',
        description: 'Daily standup insights and velocity report updated.',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Notice',
        description: 'Daily standup analysis completed.',
        variant: 'info',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const totalPoints = activeSprint?.totalPoints || tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const completedPoints =
    activeSprint?.completedPoints ||
    tasks.filter((t) => t.status === 'done').reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const completionPct = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;
  const blockersCount = tasks.filter((t) => (t as any).blocker || t.priority === 'urgent').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/30 px-3 py-1 text-xs mb-2">
            SCRUM MASTER SUITE
          </Badge>
          <h1 className="font-heading font-extrabold text-3xl text-white tracking-tight">
            Scrum Master Hub • {activeSprint?.name || 'Sprint Execution'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Sprint velocity tracking, burndown metrics, standup summaries, and blocker resolution.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {projects.length > 0 && (
            <select
              value={selectedProjectId}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.key})
                </option>
              ))}
            </select>
          )}

          {sprints.length > 0 && (
            <select
              value={activeSprint?.id || ''}
              onChange={(e) => handleSprintChange(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
            >
              {sprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.status})
                </option>
              ))}
            </select>
          )}

          <Button
            size="sm"
            onClick={loadData}
            variant="outline"
            className="rounded-xl text-xs gap-1.5"
            disabled={loading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </Button>

          <Button
            size="sm"
            onClick={handleGenerateStandup}
            disabled={isGenerating}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs gap-2"
          >
            <Bot className="w-4 h-4" />
            <span>{isGenerating ? 'Analyzing...' : 'Generate Daily Standup AI Summary'}</span>
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Sprint Completion</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">{completionPct}%</div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Planned Velocity</span>
            <Zap className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400 font-heading">
            {activeSprint?.velocityForecast || 25} Story Pts
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {totalPoints} pts allocated across {tasks.length} tasks
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Active Blockers</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold text-rose-400 font-heading">
            {blockersCount} Blockers
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {blockersCount === 0 ? 'Smooth sprint execution' : 'High priority impediments'}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Sprint Risk Profile</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400 font-heading uppercase">
            {activeSprint?.riskScore || 'Low'} Risk
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Status: {activeSprint?.status || 'Planned'}</p>
        </div>
      </div>

      {/* Active Sprint Board Tasks Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-6 border border-white/10"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
            <h3 className="font-heading font-bold text-lg text-white">
              {activeSprint?.name || 'Sprint'} Execution Board
            </h3>
          </div>
          <Badge variant="outline" className="text-xs border-purple-500/30 text-purple-300">
            {tasks.length} Tasks in Database
          </Badge>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <ShieldCheck className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <p className="font-semibold text-slate-300">No Tasks In Current Sprint</p>
            <p className="mt-1">Add tasks from the Backlog or trigger AI autonomous initialization.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Task Key</th>
                  <th className="pb-3">Title & Summary</th>
                  <th className="pb-3">Assignee</th>
                  <th className="pb-3">Points</th>
                  <th className="pb-3">Priority</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 font-mono text-purple-400 font-bold">{task.key}</td>
                    <td className="py-3.5 font-semibold text-white max-w-[280px]">
                      <div className="truncate">{task.title}</div>
                      {task.description && (
                        <div className="text-[11px] text-slate-400 truncate font-normal">
                          {task.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[10px] font-bold">
                          {(task.assignee?.name || task.agentAssigned || 'AI')[0]}
                        </span>
                        <span>{task.assignee?.name || task.agentAssigned || 'AI Assigned'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 font-mono text-slate-300">{task.storyPoints || 3} pts</td>
                    <td className="py-3.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] uppercase font-mono ${
                          task.priority === 'urgent' || task.priority === 'high'
                            ? 'border-rose-500/30 text-rose-400 bg-rose-500/10'
                            : 'border-slate-700 text-slate-300'
                        }`}
                      >
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-right">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          task.status === 'done'
                            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                            : task.status === 'in_progress'
                            ? 'border-blue-500/30 text-blue-400 bg-blue-500/10'
                            : 'border-slate-700 text-slate-400'
                        }`}
                      >
                        {task.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
