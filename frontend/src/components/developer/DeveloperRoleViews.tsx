'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Kanban, 
  Layers, 
  ListTodo, 
  CheckCircle2, 
  Clock, 
  GitPullRequest, 
  GitCommit, 
  Bot, 
  Sparkles, 
  AlertCircle,
  ExternalLink,
  ArrowRight,
  Plus
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';

// 1. DEVELOPER KANBAN VIEW
export function DeveloperKanbanView() {
  const { showToast } = useToast();
  const [tasks, setTasks] = React.useState([
    { id: 'SF-101', title: 'Implement Supabase JWT Auth Middleware', status: 'in_progress', points: 5, branch: 'feat/auth-middleware', commits: 3 },
    { id: 'SF-102', title: 'Connect pgvector Cosine Distance Search', status: 'todo', points: 8, branch: 'feat/vector-search', commits: 0 },
    { id: 'SF-103', title: 'Optimize Next.js 16 Glassmorphism Render', status: 'in_review', points: 3, branch: 'perf/glass-ui', commits: 2 },
    { id: 'SF-104', title: 'HMAC Webhook Ingestion with Idempotency', status: 'done', points: 5, branch: 'feat/gh-webhooks', commits: 4 },
  ]);

  const handleStatusChange = (id: string, newStatus: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
    showToast({
      title: 'Task Status Updated',
      description: `Task ${id} moved to ${newStatus.replace('_', ' ').toUpperCase()}`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Developer Task Board"
        description="Dedicated personal workflow board. Filtered exclusively to tasks assigned to you in active Sprint 14."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            WIP Limit: 1/3 In Progress
          </Badge>
        }
        actions={
          <div className="flex items-center gap-3">
            <Link href="/dashboard/github">
              <Button variant="outline" size="sm" className="gap-2 border-slate-700">
                <GitCommit className="w-4 h-4 text-purple-400" />
                View My Commits
              </Button>
            </Link>
          </div>
        }
      />

      {/* 4 Column Workflow */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { key: 'todo', label: 'To Do', color: 'border-slate-700 text-slate-300' },
          { key: 'in_progress', label: 'In Progress (Max 3)', color: 'border-cyan-500/40 text-cyan-400' },
          { key: 'in_review', label: 'In Review (QA)', color: 'border-amber-500/40 text-amber-400' },
          { key: 'done', label: 'Completed', color: 'border-emerald-500/40 text-emerald-400' },
        ].map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);

          return (
            <div key={col.key} className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className={`text-xs font-bold font-mono ${col.color}`}>{col.label}</span>
                <span className="text-xs text-slate-500 font-mono">({colTasks.length})</span>
              </div>

              <div className="space-y-3 min-h-[350px] bg-slate-950/40 rounded-2xl p-2.5 border border-slate-800/80">
                {colTasks.map((t) => (
                  <GlassCard key={t.id} className="p-4 border-slate-800 hover:border-cyan-500/40 transition-all space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded">
                        {t.id}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{t.points} pts</span>
                    </div>

                    <h4 className="text-xs font-semibold text-white">{t.title}</h4>

                    <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between pt-1 border-t border-slate-800/60">
                      <span>{t.branch}</span>
                      <span>{t.commits} commits</span>
                    </div>

                    {/* Quick Move Buttons */}
                    <div className="flex items-center gap-1.5 pt-1">
                      {t.status === 'todo' && (
                        <button
                          onClick={() => handleStatusChange(t.id, 'in_progress')}
                          className="w-full text-[10px] font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 py-1 rounded transition-colors text-center"
                        >
                          Start Work →
                        </button>
                      )}
                      {t.status === 'in_progress' && (
                        <button
                          onClick={() => handleStatusChange(t.id, 'in_review')}
                          className="w-full text-[10px] font-mono bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 py-1 rounded transition-colors text-center"
                        >
                          Ready for QA →
                        </button>
                      )}
                      {t.status === 'in_review' && (
                        <span className="w-full text-[10px] font-mono text-center text-slate-500 py-1">
                          Awaiting QA sign-off
                        </span>
                      )}
                      {t.status === 'done' && (
                        <span className="w-full text-[10px] font-mono text-center text-emerald-400 py-1 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 2. DEVELOPER SPRINTS VIEW
export function DeveloperSprintsView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Developer Sprint Commitments"
        description="Your allocated story points and delivery burnup progression in active Sprint 14."
        badge={
          <Badge variant="purple" size="sm" className="font-mono">
            Active: Sprint 14
          </Badge>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <GlassCard className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">My Committed Points</span>
          <div className="text-3xl font-bold text-white">21 pts</div>
          <div className="text-xs text-emerald-400">8 pts completed • 13 pts in flight</div>
        </GlassCard>

        <GlassCard className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">Days Remaining in Sprint</span>
          <div className="text-3xl font-bold text-cyan-400">6 Days</div>
          <div className="text-xs text-slate-400">Ends Friday, 6:00 PM UTC</div>
        </GlassCard>

        <GlassCard className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">Sprint Health Velocity</span>
          <div className="text-3xl font-bold text-emerald-400">100% On Track</div>
          <div className="text-xs text-slate-400">No blockers reported</div>
        </GlassCard>
      </div>

      <GlassCard className="p-6 border-slate-800">
        <h3 className="text-sm font-bold text-white mb-4">Sprint 14 Tasks Assigned to You</h3>
        <div className="divide-y divide-slate-800/80 text-xs">
          {[
            { id: 'SF-101', title: 'Implement Supabase JWT Auth Middleware', points: 5, status: 'In Progress' },
            { id: 'SF-102', title: 'Connect pgvector Cosine Distance Search', points: 8, status: 'To Do' },
            { id: 'SF-103', title: 'Optimize Next.js 16 Glassmorphism Render', points: 3, status: 'In Review' },
            { id: 'SF-104', title: 'HMAC Webhook Ingestion with Idempotency', points: 5, status: 'Done' },
          ].map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-mono text-cyan-400 font-bold">{item.id}</span>
                <span className="text-white font-medium">{item.title}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-400 font-mono">{item.points} pts</span>
                <Badge variant={item.status === 'Done' ? 'emerald' : item.status === 'In Progress' ? 'cyan' : 'amber'} size="sm">
                  {item.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

// 3. DEVELOPER BACKLOG VIEW
export function DeveloperBacklogView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Developer Technical Backlog"
        description="Engineering implementation details, Gherkin acceptance criteria, and task dependencies."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            INVEST Criteria Verified
          </Badge>
        }
      />

      <div className="space-y-4">
        {[
          {
            id: 'US-201',
            title: 'As an authenticated engineer, I require pgvector RAG queries with < 50ms latency',
            acceptance: 'Given architectural markdown docs are embedded, When a developer asks a question, Then top 5 cosine matches are cited with 768-dim similarity.',
            points: 8,
            priority: 'High'
          },
          {
            id: 'US-202',
            title: 'As a backend developer, I require HMAC SHA-256 validation for GitHub webhooks',
            acceptance: 'Given an incoming GitHub delivery header, When X-Hub-Signature-256 is validated, Then X-GitHub-Delivery idempotency entry is stored.',
            points: 5,
            priority: 'Critical'
          },
          {
            id: 'US-203',
            title: 'As a frontend developer, I require client role isolation in Sidebar navigation',
            acceptance: 'Given a user with client role, When viewing sidebar, Then internal backlogs and QA telemetry are strictly concealed.',
            points: 5,
            priority: 'High'
          }
        ].map((story) => (
          <GlassCard key={story.id} className="p-6 border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                {story.id}
              </span>
              <div className="flex items-center gap-2">
                <Badge variant={story.priority === 'Critical' ? 'destructive' : 'amber'} size="sm">
                  {story.priority}
                </Badge>
                <span className="font-mono text-xs text-slate-400">{story.points} Story Points</span>
              </div>
            </div>

            <h3 className="text-sm font-bold text-white">{story.title}</h3>

            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 font-mono leading-relaxed">
              <span className="text-cyan-400 font-bold block mb-1">Acceptance Criteria (Gherkin):</span>
              {story.acceptance}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
