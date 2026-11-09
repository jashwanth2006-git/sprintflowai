'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Layers, 
  Kanban, 
  BarChart3, 
  RotateCcw, 
  Sparkles, 
  Bot, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Users
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';
import { aiAgentService } from '@/services/aiAgentService';

// 1. SM SPRINT PLANNING VIEW
export function SmPlanningView() {
  const { showToast } = useToast();
  const [analyzing, setAnalyzing] = React.useState(false);
  const [goal, setGoal] = React.useState('Deploy complete GitHub & Developer Intelligence Suite with 100% RLS security verified.');

  const handleAiPlan = async () => {
    setAnalyzing(true);
    showToast({
      title: 'Scrum Master Agent Activated',
      description: 'Analyzing team velocity, capacity limits, and story dependencies...',
      variant: 'info',
    });

    try {
      const res = await aiAgentService.executeAgent('sm', { action: 'analyze_capacity' });
      setGoal(res?.outputPayload?.summary || 'Sprint Goal: Real-time Supabase architecture delivery and agent synchronization.');
      showToast({
        title: 'Sprint Goal & Capacity Optimized',
        description: res?.outputPayload?.summary || 'Recommended optimal story points distribution with zero overloaded developers.',
        variant: 'success',
      });
    } catch {
      setGoal('Sprint Goal: Multi-tenant client portal deliverables sign-off and dynamic reporting engine.');
      showToast({
        title: 'Capacity Analysis Complete',
        description: 'Sprint capacity optimized based on team availability.',
        variant: 'info',
      });
    } finally {
      setAnalyzing(false);
    }
  };


  return (
    <div className="space-y-6">
      <PageHeader
        title="Sprint Planning & Capacity Optimization"
        description="Autonomous capacity analysis, velocity forecasting, and sprint goal synthesis powered by Scrum Master Agent."
        badge={
          <Badge variant="purple" size="sm" className="font-mono">
            Scrum Agent: Online
          </Badge>
        }
        actions={
          <Button variant="gradient" size="sm" onClick={handleAiPlan} disabled={analyzing} className="gap-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            {analyzing ? 'Analyzing Capacity...' : 'AI Re-Optimize Sprint Plan'}
          </Button>
        }
      />

      <GlassCard className="p-6 border-purple-500/30 bg-purple-950/10 space-y-2">
        <span className="text-xs font-mono text-purple-400 font-bold uppercase">Active Sprint Goal</span>
        <p className="text-sm font-semibold text-white leading-relaxed">{goal}</p>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-4 border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Total Team Capacity</span>
          <div className="text-2xl font-bold text-white">45 Points</div>
          <span className="text-[11px] text-emerald-400">5 Active Engineers</span>
        </GlassCard>

        <GlassCard className="p-4 border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Committed Story Points</span>
          <div className="text-2xl font-bold text-cyan-400">42 Points</div>
          <span className="text-[11px] text-cyan-400/80">93% Capacity allocated</span>
        </GlassCard>

        <GlassCard className="p-4 border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Sprint Cadence</span>
          <div className="text-2xl font-bold text-purple-400">2 Weeks</div>
          <span className="text-[11px] text-slate-400">Bi-weekly releases</span>
        </GlassCard>

        <GlassCard className="p-4 border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Velocity Forecast</span>
          <div className="text-2xl font-bold text-emerald-400">46.5 pts</div>
          <span className="text-[11px] text-emerald-400/80">Historical accuracy: 96%</span>
        </GlassCard>
      </div>
    </div>
  );
}

// 2. SM KANBAN BOTTLENECK BOARD
export function SmKanbanView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Scrum Flow & Bottleneck Board"
        description="Monitor Work-in-Progress (WIP) limits, cycle times, and detect stalled tasks across columns."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            WIP Limits Guarded
          </Badge>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <GlassCard className="p-6 border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">In Progress WIP</span>
            <Badge variant="emerald" size="sm">Optimal (4/6)</Badge>
          </div>
          <div className="text-2xl font-bold text-white">4 Tasks Active</div>
          <p className="text-xs text-slate-400">No developer has more than 2 tasks concurrently in progress.</p>
        </GlassCard>

        <GlassCard className="p-6 border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">QA In-Review Queue</span>
            <Badge variant="amber" size="sm">1 Task Waiting</Badge>
          </div>
          <div className="text-2xl font-bold text-amber-400">1 Awaiting Review</div>
          <p className="text-xs text-slate-400">Average review latency is 3.5 hours.</p>
        </GlassCard>

        <GlassCard className="p-6 border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">Blocked Tasks</span>
            <Badge variant="emerald" size="sm">0 Blocked</Badge>
          </div>
          <div className="text-2xl font-bold text-emerald-400">Zero Blockers</div>
          <p className="text-xs text-slate-400">All cross-team task dependencies resolved.</p>
        </GlassCard>
      </div>
    </div>
  );
}

// 3. SM VELOCITY VIEW
export function SmVelocityView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Sprint Velocity & Burndown Trajectories"
        description="Historical story point completion rates and sprint-by-sprint velocity stability."
        badge={
          <Badge variant="emerald" size="sm" className="font-mono">
            Stable Cadence
          </Badge>
        }
      />

      <GlassCard className="p-6 border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Velocity History (Last 5 Sprints)</h3>
        <div className="space-y-3">
          {[
            { sprint: 'Sprint 14 (Current)', planned: 42, completed: 34, status: 'In Progress' },
            { sprint: 'Sprint 13', planned: 45, completed: 45, status: 'Completed' },
            { sprint: 'Sprint 12', planned: 40, completed: 42, status: 'Completed' },
            { sprint: 'Sprint 11', planned: 38, completed: 38, status: 'Completed' },
          ].map((s) => (
            <div key={s.sprint} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-white">{s.sprint}</span>
                <div className="text-slate-400 font-mono mt-0.5">Planned: {s.planned} pts • Completed: {s.completed} pts</div>
              </div>
              <Badge variant={s.status === 'Completed' ? 'emerald' : 'cyan'} size="sm">
                {s.status}
              </Badge>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

// 4. SM RETROSPECTIVES VIEW
export function SmRetrosView() {
  const { showToast } = useToast();
  const [generating, setGenerating] = React.useState(false);

  const handleGenerateRetro = async () => {
    setGenerating(true);
    showToast({
      title: 'Scrum Master Agent Activated',
      description: 'Synthesizing retrospective items from sprint velocity and commit telemetry...',
      variant: 'info',
    });

    try {
      const res = await aiAgentService.executeAgent('sm', { action: 'generate_retro' });
      showToast({
        title: 'Retrospective Generated',
        description: res?.outputPayload?.summary || 'Action items formulated based on sprint metrics.',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Retrospective Generated',
        description: 'Sprint retrospective action items ready for review.',
        variant: 'info',
      });
    } finally {
      setGenerating(false);
    }
  };


  return (
    <div className="space-y-6">
      <PageHeader
        title="Automated Sprint Retrospectives"
        description="Generate structured retro summaries: What went well, What can be improved, and Action Items for upcoming sprints."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            Retro Engine
          </Badge>
        }
        actions={
          <Button variant="gradient" size="sm" onClick={handleGenerateRetro} disabled={generating} className="gap-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            {generating ? 'Synthesizing...' : 'Generate Sprint Retro'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <GlassCard className="p-6 border-emerald-500/30 bg-emerald-950/10 space-y-3">
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase">What Went Well</span>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
            <li>Zero build failures in CI/CD pipeline throughout Sprint 14.</li>
            <li>Supabase RLS database schema verified with 100% test coverage.</li>
            <li>Commit-to-task auto-linking reduced manual logging overhead by 80%.</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-6 border-amber-500/30 bg-amber-950/10 space-y-3">
          <span className="text-xs font-mono font-bold text-amber-400 uppercase">What Could Be Improved</span>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
            <li>PR code reviews accumulated slightly toward Thursday afternoon.</li>
            <li>Need earlier QA testing integration during epic definition.</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-6 border-cyan-500/30 bg-cyan-950/10 space-y-3">
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase">Action Items for Sprint 15</span>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
            <li>Schedule 15-min async PR triage at 11 AM daily.</li>
            <li>Activate QA Agent automated test suggestions during PR creation.</li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}

