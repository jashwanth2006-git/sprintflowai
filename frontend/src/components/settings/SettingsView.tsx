'use client';

import * as React from 'react';
import { Settings, Bot, Shield, Cpu, Key, Save, CheckCircle2, GitBranch, MessageSquare } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

export function SettingsView() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = React.useState('general');

  // Form states
  const [workspaceName, setWorkspaceName] = React.useState('SprintFlow Core Org');
  const [sprintDuration, setSprintDuration] = React.useState('2');
  const [selectedModel, setSelectedModel] = React.useState('gemini-1.5-pro');
  const [autoRefineBacklog, setAutoRefineBacklog] = React.useState(true);
  const [githubConnected, setGithubConnected] = React.useState(true);
  const [slackConnected, setSlackConnected] = React.useState(true);
  const [jiraConnected, setJiraConnected] = React.useState(false);

  const handleSave = () => {
    showToast({
      title: 'Workspace Settings Saved',
      description: 'AI model parameters and sprint policies have been updated.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Configuration & Settings"
        description="Manage workspace organization, multi-agent AI model inference parameters, security keys, and third-party integrations."
        actions={
          <Button variant="gradient" size="sm" onClick={handleSave} className="gap-2">
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </Button>
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general" icon={Settings}>
            General
          </TabsTrigger>
          <TabsTrigger value="ai" icon={Bot}>
            AI Agent Models
          </TabsTrigger>
          <TabsTrigger value="integrations" icon={GitBranch}>
            Integrations
          </TabsTrigger>
          <TabsTrigger value="security" icon={Shield}>
            Security & RLS
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general">
          <GlassCard className="p-6 border-white/10 space-y-6 max-w-3xl">
            <h4 className="font-heading font-bold text-base text-white">
              General Agile Workspace Settings
            </h4>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Workspace Name
                </label>
                <Input
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Default Sprint Duration
                  </label>
                  <select
                    value={sprintDuration}
                    onChange={(e) => setSprintDuration(e.target.value)}
                    className="w-full h-9 px-3 py-1.5 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="1">1 Week</option>
                    <option value="2">2 Weeks (Recommended)</option>
                    <option value="3">3 Weeks</option>
                    <option value="4">4 Weeks</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Story Point Scale
                  </label>
                  <select
                    defaultValue="fibonacci"
                    className="w-full h-9 px-3 py-1.5 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="fibonacci">Fibonacci (1, 2, 3, 5, 8, 13, 21)</option>
                    <option value="tshirt">T-Shirt Sizes (XS, S, M, L, XL)</option>
                    <option value="linear">Linear (1 to 10)</option>
                  </select>
                </div>
              </div>
            </div>
          </GlassCard>
        </TabsContent>

        {/* AI Agent Models Tab */}
        <TabsContent value="ai">
          <GlassCard className="p-6 border-white/10 space-y-6 max-w-3xl">
            <div>
              <h4 className="font-heading font-bold text-base text-white">
                Multi-Agent Inference & Reasoning Engines
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Configure foundation LLM backbones for Product Owner, Scrum Master, QA, and Risk Agents.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'gemini-1.5-pro',
                  name: 'Gemini 1.5 Pro',
                  provider: 'Google DeepMind',
                  desc: 'Recommended for 1M+ context window, complex multi-file repo synthesis, and PRD generation.',
                  badge: 'Recommended',
                },
                {
                  id: 'gemini-1.5-flash',
                  name: 'Gemini 1.5 Flash',
                  provider: 'Google DeepMind',
                  desc: 'Ultra-low latency inference ideal for real-time daily standup audio transcription.',
                  badge: 'Fastest',
                },
                {
                  id: 'claude-3-5-sonnet',
                  name: 'Claude 3.5 Sonnet',
                  provider: 'Anthropic',
                  desc: 'High precision code generation and test scenario mapping.',
                  badge: 'Code Optimized',
                },
              ].map((model) => (
                <div
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                    selectedModel === model.id
                      ? 'border-indigo-500/50 bg-indigo-950/20'
                      : 'border-white/10 bg-slate-950/40 hover:bg-slate-950/80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-white">
                          {model.name}
                        </span>
                        <Badge variant="cyan" size="sm">
                          {model.badge}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 font-normal">
                        {model.desc}
                      </p>
                    </div>
                  </div>

                  <div className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center shrink-0 mt-1">
                    {selectedModel === model.id && (
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations">
          <GlassCard className="p-6 border-white/10 space-y-6 max-w-3xl">
            <h4 className="font-heading font-bold text-base text-white">
              Connected Developer Ecosystem
            </h4>

            <div className="divide-y divide-white/[0.06] text-xs">
              <div className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <GitBranch className="w-5 h-5 text-slate-300" />
                  <div>
                    <span className="font-bold text-white block">GitHub Webhooks</span>
                    <span className="text-slate-400 text-[11px]">
                      Sync pull requests, issue mentions, and branch events.
                    </span>
                  </div>
                </div>
                <Badge variant={githubConnected ? 'emerald' : 'outline'} size="sm">
                  {githubConnected ? 'Connected' : 'Disconnected'}
                </Badge>
              </div>

              <div className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-indigo-400" />
                  <div>
                    <span className="font-bold text-white block">Slack Bot Sync</span>
                    <span className="text-slate-400 text-[11px]">
                      Post automated standup digests and risk alerts to channels.
                    </span>
                  </div>
                </div>
                <Badge variant={slackConnected ? 'emerald' : 'outline'} size="sm">
                  {slackConnected ? 'Connected' : 'Disconnected'}
                </Badge>
              </div>
            </div>
          </GlassCard>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <GlassCard className="p-6 border-white/10 space-y-6 max-w-3xl">
            <h4 className="font-heading font-bold text-base text-white">
              Security, Supabase RLS & Encryption
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              SprintFlow AI employs strict PostgreSQL Row-Level Security (RLS) on Supabase. AI reasoning agent API calls are authenticated via cryptographically signed JWT tokens with zero plain-text token exposure.
            </p>
            <div className="p-4 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-300">PostgreSQL Row-Level Security</span>
              <Badge variant="emerald" size="sm">Enforced 100%</Badge>
            </div>
          </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
