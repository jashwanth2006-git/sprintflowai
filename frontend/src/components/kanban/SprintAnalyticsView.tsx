'use client';

import * as React from 'react';
import {
  TrendingDown,
  Zap,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Layers,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { TaskItem, TaskStatus } from '@/types';

export interface SprintAnalyticsViewProps {
  tasks: TaskItem[];
  sprintName?: string;
}

export function SprintAnalyticsView({ tasks, sprintName = 'Sprint 14' }: SprintAnalyticsViewProps) {
  // Aggregate Metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const inReviewTasks = tasks.filter((t) => t.status === 'in_review').length;
  const pendingTasks = tasks.filter((t) => t.status === 'todo' || t.status === 'backlog').length;

  const totalPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const completedPoints = tasks
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const completionRate = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  // Workload per member
  const memberWorkload = React.useMemo(() => {
    const map = new Map<string, { name: string; avatar: string; points: number; count: number }>();
    tasks.forEach((task) => {
      if (task.assignee) {
        const key = task.assignee.name;
        const existing = map.get(key) || {
          name: task.assignee.name,
          avatar: task.assignee.avatar,
          points: 0,
          count: 0,
        };
        existing.points += task.storyPoints || 0;
        existing.count += 1;
        map.set(key, existing);
      }
    });
    return Array.from(map.values());
  }, [tasks]);

  // Burndown 14-day projection data
  const burndownPoints = [
    { day: 'Day 1', ideal: totalPoints, actual: totalPoints },
    { day: 'Day 3', ideal: Math.round(totalPoints * 0.85), actual: Math.round(totalPoints * 0.9) },
    { day: 'Day 5', ideal: Math.round(totalPoints * 0.7), actual: Math.round(totalPoints * 0.75) },
    { day: 'Day 7', ideal: Math.round(totalPoints * 0.55), actual: Math.round(totalPoints * 0.6) },
    { day: 'Day 9', ideal: Math.round(totalPoints * 0.4), actual: Math.round(totalPoints * 0.42) },
    { day: 'Day 11', ideal: Math.round(totalPoints * 0.25), actual: Math.round(totalPoints * 0.28) },
    { day: 'Day 14', ideal: 0, actual: Math.max(0, totalPoints - completedPoints) },
  ];

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Completion Rate</p>
            <h4 className="text-2xl font-heading font-bold text-emerald-400 mt-1">
              {completionRate}%
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {completedPoints} of {totalPoints} pts completed
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </GlassCard>

        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Sprint Velocity</p>
            <h4 className="text-2xl font-heading font-bold text-white mt-1">
              38 <span className="text-xs font-normal text-slate-400 font-mono">pts/wk</span>
            </h4>
            <p className="text-[11px] text-indigo-400 mt-0.5 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              <span>+8.4% vs historical avg</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Zap className="w-5 h-5" />
          </div>
        </GlassCard>

        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">In Progress & Review</p>
            <h4 className="text-2xl font-heading font-bold text-cyan-400 mt-1">
              {inProgressTasks + inReviewTasks} <span className="text-xs font-normal text-slate-400 font-mono">tickets</span>
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Active sprint load</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Clock className="w-5 h-5" />
          </div>
        </GlassCard>

        <GlassCard hoverEffect className="p-4 border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Overdue / Delayed</p>
            <h4 className="text-2xl font-heading font-bold text-rose-400 mt-1">
              0 <span className="text-xs font-normal text-slate-400 font-mono">tickets</span>
            </h4>
            <p className="text-[11px] text-emerald-400 mt-0.5">On track for deadline</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sprint Burndown Trajectory Chart */}
        <GlassCard className="p-6 border-white/10 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-heading font-bold text-white text-base">
                Sprint Burndown Velocity
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Ideal burndown slope vs. actual story points delivered
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-slate-500 rounded" />
                <span className="text-slate-400">Ideal Guideline</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-1 bg-indigo-500 rounded" />
                <span className="text-indigo-400 font-bold">Actual Burndown</span>
              </div>
            </div>
          </div>

          {/* Visual SVG / Bar Burndown representation */}
          <div className="h-64 pt-6 flex items-end justify-between gap-2 border-b border-white/10 pb-4">
            {burndownPoints.map((point) => {
              const maxPts = totalPoints || 42;
              const actualHeight = Math.max(8, Math.round((point.actual / maxPts) * 100));
              const idealHeight = Math.max(8, Math.round((point.ideal / maxPts) * 100));

              return (
                <div key={point.day} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full flex items-end justify-center gap-1.5 h-48">
                    {/* Ideal Bar */}
                    <div
                      className="w-2.5 rounded-t bg-slate-700/50 transition-all duration-300"
                      style={{ height: `${idealHeight}%` }}
                      title={`Ideal: ${point.ideal} pts`}
                    />
                    {/* Actual Bar */}
                    <div
                      className="w-3 rounded-t bg-gradient-to-t from-blue-600 to-indigo-500 transition-all duration-300 group-hover:from-indigo-500 group-hover:to-cyan-400 shadow-lg shadow-indigo-950/50"
                      style={{ height: `${actualHeight}%` }}
                      title={`Actual: ${point.actual} pts`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{point.day}</span>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300">Target Closure: <strong>March 15, 2026</strong></span>
            <span className="text-emerald-400">Forecast Status: <strong>Optimal Sprint Velocity</strong></span>
          </div>
        </GlassCard>

        {/* Team Workload Distribution */}
        <GlassCard className="p-6 border-white/10 space-y-4">
          <div>
            <h4 className="font-heading font-bold text-white text-base">
              Team Workload Balance
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Assigned story points and capacity saturation
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {memberWorkload.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 font-mono">
                No active task assignments
              </div>
            ) : (
              memberWorkload.map((m) => {
                const maxWorkload = 20;
                const capacityPct = Math.min(100, Math.round((m.points / maxWorkload) * 100));
                const isOverloaded = capacityPct > 80;

                return (
                  <div key={m.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Avatar src={m.avatar} fallback={m.name} size="xs" />
                        <span className="font-medium text-white truncate max-w-[120px]">{m.name}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-slate-400">{m.count} tasks</span>
                        <span className={`font-bold ${isOverloaded ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {m.points} pts
                        </span>
                      </div>
                    </div>

                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOverloaded
                            ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                            : 'bg-gradient-to-r from-blue-600 to-emerald-400'
                        }`}
                        style={{ width: `${capacityPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

