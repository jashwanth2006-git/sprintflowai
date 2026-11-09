'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { FileCode, ListTodo, Clock, Bot, CheckCircle2, GitPullRequest, Zap, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { projectService } from '@/services/projectService';
import { taskService } from '@/services/taskService';
import { Project, TaskItem } from '@/types';

export default function DeveloperDashboard() {
  const { showToast } = useToast();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>('');
  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [loading, setLoading] = React.useState(true);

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
        const fetchedTasks = await taskService.getTasks(targetId);
        setTasks(fetchedTasks);
      } else {
        setTasks([]);
      }
    } catch {
      showToast({
        title: 'Error Loading Workstation',
        description: 'Failed to fetch developer tasks from Supabase.',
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
      const fetchedTasks = await taskService.getTasks(projectId);
      setTasks(fetchedTasks);
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to load tasks for selected project.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStatus = async (task: TaskItem) => {
    const cycle: Record<string, 'todo' | 'in_progress' | 'in_review' | 'done'> = {
      todo: 'in_progress',
      in_progress: 'in_review',
      in_review: 'done',
      done: 'todo',
    };
    const nextStatus = cycle[task.status] || 'in_progress';

    try {
      await taskService.updateTaskStatus(task.id, nextStatus);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
      showToast({
        title: 'Task Advanced',
        description: `${task.key} is now ${nextStatus.replace('_', ' ')}.`,
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to update task status.',
        variant: 'error',
      });
    }
  };

  const totalPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const completedPoints = tasks
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress' || t.status === 'in_review').length;
  const completionRate = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 px-3 py-1 text-xs mb-2">
            DEVELOPER WORKSPACE
          </Badge>
          <h1 className="font-heading font-extrabold text-3xl text-white tracking-tight">
            Developer Sprint Workstation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Assigned story points, sprint backlog execution, code implementation, and status tracking.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {projects.length > 0 && (
            <select
              value={selectedProjectId}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.key})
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
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Allocated Story Points</span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">{totalPoints} Story Pts</div>
          <p className="text-[11px] text-emerald-400 mt-1">
            {completedPoints} Pts Completed ({completionRate}%)
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>In-Flight Tasks</span>
            <GitPullRequest className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400 font-heading">
            {inProgressCount} Tasks Active
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Under Development or Code Review</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400 font-heading">
            {tasks.filter((t) => t.status === 'done').length} Completed
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Ready for QA Acceptance</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Total Sprint Tasks</span>
            <ListTodo className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">{tasks.length} Tasks</div>
          <p className="text-[11px] text-slate-400 mt-1">Directly Persisted in Supabase</p>
        </div>
      </div>

      {/* Developer Tasks Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-6 border border-white/10"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-emerald-400" />
            <h3 className="font-heading font-bold text-lg text-white">Active Implementation Tasks</h3>
          </div>
          <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-300">
            {tasks.length} Assigned in Database
          </Badge>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <FileCode className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <p className="font-semibold text-slate-300">No Tasks Assigned Yet</p>
            <p className="mt-1">Tasks generated during project initialization will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Task Key</th>
                  <th className="pb-3">Title & Summary</th>
                  <th className="pb-3">Priority</th>
                  <th className="pb-3">Points</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 font-mono text-emerald-400 font-bold">{task.key}</td>
                    <td className="py-3.5 font-semibold text-white max-w-[300px]">
                      <div className="truncate">{task.title}</div>
                      {task.description && (
                        <div className="text-[11px] text-slate-400 truncate font-normal">
                          {task.description}
                        </div>
                      )}
                    </td>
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
                    <td className="py-3.5 font-mono text-slate-300">{task.storyPoints || 3} pts</td>
                    <td className="py-3.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] uppercase ${
                          task.status === 'done'
                            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                            : task.status === 'in_progress'
                            ? 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10'
                            : task.status === 'in_review'
                            ? 'border-purple-500/30 text-purple-400 bg-purple-500/10'
                            : 'border-slate-700 text-slate-400'
                        }`}
                      >
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleAdvanceStatus(task)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                      >
                        Next Stage →
                      </button>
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
