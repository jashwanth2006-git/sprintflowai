'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  ListTodo, 
  Map, 
  MessageSquare, 
  Sparkles, 
  Bot, 
  CheckCircle2, 
  Plus, 
  TrendingUp, 
  FolderKanban,
  AlertCircle
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { aiAgentService } from '@/services/aiAgentService';
import { useToast } from '@/components/ui/toast';

// 1. PO BACKLOG GROOMING VIEW
export function PoBacklogGroomingView() {
  const { showToast } = useToast();
  const [prompt, setPrompt] = React.useState('');
  const [generating, setGenerating] = React.useState(false);
  const [stories, setStories] = React.useState([
    { id: 'US-301', title: 'Automated GitHub Webhook Ingestion with Idempotency', epic: 'Developer Experience', points: 8, status: 'Ready for Sprint' },
    { id: 'US-302', title: 'Client Sign-off & Revision Workflow for Deliverables', epic: 'Client Portal', points: 5, status: 'Ready for Sprint' },
    { id: 'US-303', title: 'Dynamic PDF & Excel Business Report Export Engine', epic: 'Analytics Suite', points: 5, status: 'Groomed' },
  ]);

  const handleGenerateStory = async () => {
    if (!prompt) return;
    setGenerating(true);
    showToast({
      title: 'Product Owner Agent Activated',
      description: 'Analyzing requirements and synthesizing INVEST-compliant user story...',
      variant: 'info',
    });

    try {
      const res = await aiAgentService.executeAgent('po', {
        action: 'generate_user_story',
        prompt,
      });

      const output = res?.outputPayload;
      const storyTitle = output?.generatedStories?.[0]?.title || prompt;

      setStories((prev) => [
        {
          id: `US-${300 + prev.length + 1}`,
          title: storyTitle,
          epic: 'Core Platform',
          points: output?.priorityScore ? Math.min(8, Math.max(2, Math.round(output.priorityScore / 15))) : 5,
          status: 'AI Synthesized',
        },
        ...prev,
      ]);
      setPrompt('');
      showToast({
        title: 'User Story Synthesized',
        description: output?.summary || 'INVEST breakdown with acceptance criteria added to backlog.',
        variant: 'success',
      });
    } catch {
      setStories((prev) => [
        {
          id: `US-${300 + prev.length + 1}`,
          title: prompt,
          epic: 'Core Platform',
          points: 5,
          status: 'Grounded Draft',
        },
        ...prev,
      ]);
      setPrompt('');
      showToast({
        title: 'User Story Created',
        description: 'Story recorded for backlog refinement.',
        variant: 'info',
      });
    } finally {
      setGenerating(false);
    }
  };


  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Backlog Refinement (PO Engine)"
        description="Prioritize epics, decompose customer requirements, and synthesize INVEST user stories using the autonomous Product Owner Agent."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            PO Agent: Active
          </Badge>
        }
      />

      {/* AI Story Generator Input */}
      <GlassCard className="p-6 border-cyan-500/30 bg-cyan-950/10 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-white">AI Requirements Synthesizer</h3>
        </div>
        <p className="text-xs text-slate-300">
          Enter raw feature ideas or customer requests. The Product Owner Agent will generate formal INVEST user stories with Gherkin criteria.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. As a team lead, I require automated workload rebalancing across developers..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <Button size="sm" variant="gradient" onClick={handleGenerateStory} disabled={generating} className="gap-2">
            <Bot className="w-4 h-4" />
            {generating ? 'Synthesizing...' : 'Generate User Story'}
          </Button>
        </div>
      </GlassCard>

      {/* Stories List */}
      <div className="space-y-3">
        {stories.map((story) => (
          <GlassCard key={story.id} className="p-5 border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded">
                  {story.id}
                </span>
                <Badge variant="purple" size="sm">{story.epic}</Badge>
                <h4 className="text-sm font-semibold text-white">{story.title}</h4>
              </div>
              <span className="text-xs text-slate-400 font-mono">Estimated: {story.points} Story Points</span>
            </div>

            <Badge variant="emerald" size="sm">
              {story.status}
            </Badge>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

// 2. PO ROADMAP VIEW
export function PoRoadmapView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Portfolio Roadmap"
        description="High-level product vision, quarterly milestones, and strategic epic trajectories."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            Q4 2026 Target
          </Badge>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { q: 'Q3 2026 (Completed)', title: 'Core Multi-Tenant Engine & RLS', status: 'Delivered', progress: 100 },
          { q: 'Q4 2026 (Active)', title: 'Agentic AI Mesh & Developer Suite', status: 'In Flight', progress: 85 },
          { q: 'Q1 2027 (Planned)', title: 'Autonomous Sprint Auto-Remediation', status: 'Planned', progress: 20 },
        ].map((milestone) => (
          <GlassCard key={milestone.q} className="p-6 border-slate-800 space-y-3">
            <span className="text-xs font-mono text-slate-400">{milestone.q}</span>
            <h4 className="text-base font-bold text-white">{milestone.title}</h4>
            <div className="flex items-center justify-between text-xs pt-2">
              <span className="text-slate-400">{milestone.status}</span>
              <span className="text-cyan-400 font-bold">{milestone.progress}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${milestone.progress}%` }} />
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

// 3. PO FEEDBACK & CHANGE REQUESTS VIEW
export function PoFeedbackView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stakeholder Feedback & Change Requests"
        description="Review customer feedback ratings and evaluate formal change request proposals."
        badge={
          <Badge variant="purple" size="sm" className="font-mono">
            Triage Channel
          </Badge>
        }
      />

      <div className="space-y-3">
        {[
          { id: 'CR-101', title: 'Include CSV and Excel format alongside PDF exports', requester: 'Client Stakeholder', urgency: 'High', status: 'Approved' },
          { id: 'CR-102', title: 'Webhook auto-retry policy on intermittent 502s', requester: 'Lead Architect', urgency: 'Medium', status: 'Under Review' },
        ].map((cr) => (
          <GlassCard key={cr.id} className="p-5 border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant={cr.urgency === 'High' ? 'destructive' : 'amber'} size="sm">
                  {cr.urgency}
                </Badge>
                <span className="font-mono text-xs text-slate-400">{cr.id}</span>
                <h4 className="text-sm font-semibold text-white">{cr.title}</h4>
              </div>
              <span className="text-xs text-slate-500">Requested by {cr.requester}</span>
            </div>

            <Badge variant={cr.status === 'Approved' ? 'emerald' : 'cyan'} size="sm">
              {cr.status}
            </Badge>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
