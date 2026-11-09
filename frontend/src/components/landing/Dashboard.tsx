'use client';

import { motion } from 'framer-motion';
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Bot,
  Sparkles,
  Zap,
  Activity,
  FileCode,
  ShieldCheck,
  MessageSquare,
  BookOpen,
  LayoutDashboard,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const kanbanColumns = [
    {
      title: 'Backlog',
      count: 12,
      color: 'border-slate-700/60 bg-slate-900/40',
      items: [
        { id: 'SF-104', title: 'AI-based Sprint Retrospective Generator', tag: 'AI Feature', agent: 'Product Owner' },
        { id: 'SF-108', title: 'Automated Jira & GitHub Sync', tag: 'Integration', agent: 'Scrum Master' },
      ],
    },
    {
      title: 'In Progress',
      count: 5,
      color: 'border-blue-500/40 bg-blue-950/20',
      items: [
        { id: 'SF-98', title: 'Autonomous QA Test Suite Generation', tag: 'Automation', agent: 'QA Agent' },
        { id: 'SF-101', title: 'Risk Score Prediction Engine', tag: 'Machine Learning', agent: 'Risk Agent' },
      ],
    },
    {
      title: 'Review',
      count: 3,
      color: 'border-purple-500/40 bg-purple-950/20',
      items: [
        { id: 'SF-95', title: 'Daily Standup Slack Bot Summary', tag: 'Communication', agent: 'Meeting Agent' },
      ],
    },
    {
      title: 'Done',
      count: 24,
      color: 'border-emerald-500/40 bg-emerald-950/20',
      items: [
        { id: 'SF-88', title: 'Sprint Velocity Analytics Dashboard', tag: 'Analytics', agent: 'Knowledge Agent' },
      ],
    },
  ];

  const agents = [
    { name: 'Product Owner', role: 'Backlog & User Stories', icon: Bot, color: 'from-blue-500 to-indigo-500', glow: 'shadow-blue-500/30' },
    { name: 'Scrum Master', role: 'Orchestration & Standups', icon: Zap, color: 'from-indigo-500 to-purple-500', glow: 'shadow-indigo-500/30' },
    { name: 'QA Agent', role: 'Automated Test Scenarios', icon: FileCode, color: 'from-purple-500 to-pink-500', glow: 'shadow-purple-500/30' },
    { name: 'Knowledge Agent', role: 'Docs & Code Insights', icon: BookOpen, color: 'from-cyan-500 to-blue-500', glow: 'shadow-cyan-500/30' },
    { name: 'Meeting Agent', role: 'Voice & Slack Summaries', icon: MessageSquare, color: 'from-emerald-500 to-teal-500', glow: 'shadow-emerald-500/30' },
    { name: 'Risk Agent', role: 'Bottleneck Prediction', icon: ShieldCheck, color: 'from-amber-500 to-rose-500', glow: 'shadow-amber-500/30' },
  ];

  return (
    <section className="relative pb-24 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs font-mono mb-4">
          <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
          <span>REAL-TIME AGENTIC DASHBOARD</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Experience Autonomous <span className="text-gradient">Sprint Control</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg">
          Monitor live AI agent orchestrations, Kanban progress, burndown velocity, and automated risk analysis in real time.
        </p>
      </div>

      {/* Container with Floating 3D Card Animation */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative rounded-3xl p-1 sm:p-2 bg-gradient-to-b from-white/15 via-white/5 to-white/0 shadow-2xl shadow-indigo-950/60"
      >
        <div className="glass-panel-glow rounded-[22px] overflow-hidden p-4 sm:p-8 border border-white/10">
          
          {/* Header Bar Mockup */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-xs font-mono text-slate-400 border-l border-white/10 pl-3">
                SprintFlow AI Dashboard • Active Sprint 14
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 px-3 py-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>6 AI Agents Active</span>
              </Badge>
              <div className="text-xs text-slate-400 font-mono hidden sm:block">
                Velocity: <span className="text-white font-semibold">48 pts</span>
              </div>
            </div>
          </div>

          {/* Analytics Header Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
            <div className="bg-slate-900/80 rounded-xl p-4 border border-white/[0.06]">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Sprint Completion</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-white font-heading">92%</div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full w-[92%]" />
              </div>
            </div>

            <div className="bg-slate-900/80 rounded-xl p-4 border border-white/[0.06]">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>AI Risk Score</span>
                <AlertTriangle className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400 font-heading">Low (4%)</div>
              <span className="text-[11px] text-slate-400">0 critical blockers detected</span>
            </div>

            <div className="bg-slate-900/80 rounded-xl p-4 border border-white/[0.06]">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Sprint Velocity</span>
                <Activity className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-white font-heading">48 Story Pts</div>
              <span className="text-[11px] text-emerald-400">↑ 18% vs last sprint</span>
            </div>

            <div className="bg-slate-900/80 rounded-xl p-4 border border-white/[0.06]">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Autonomous Output</span>
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-cyan-400 font-heading">142 Actions</div>
              <span className="text-[11px] text-slate-400">Backlog, QA & Standups</span>
            </div>
          </div>

          {/* AI Agent Nodes Network Bar */}
          <div className="my-8 p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-indigo-500/20 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-semibold text-white font-heading">Agentic Orchestration Network</h4>
              </div>
              <span className="text-xs text-indigo-400 font-mono">Real-time Agent Mesh</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {agents.map((agent) => {
                const Icon = agent.icon;
                return (
                  <motion.div
                    key={agent.name}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="bg-slate-900/90 rounded-xl p-3 border border-white/10 hover:border-indigo-500/40 transition-all cursor-pointer group"
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${agent.color} flex items-center justify-center text-white mb-2 shadow-md ${agent.glow}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {agent.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{agent.role}</div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Kanban Board Mockup */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {kanbanColumns.map((col) => (
              <div key={col.title} className={`rounded-xl p-3.5 border ${col.color} flex flex-col gap-3`}>
                <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                  <span className="text-xs font-bold text-slate-200 font-heading">{col.title}</span>
                  <span className="text-[11px] font-mono bg-white/10 px-2 py-0.5 rounded-full text-slate-300">
                    {col.count}
                  </span>
                </div>

                <div className="space-y-3">
                  {col.items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-900/90 rounded-lg p-3 border border-white/[0.08] hover:border-indigo-500/30 transition-all shadow-sm"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                        <span>{item.id}</span>
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-indigo-500/30 text-indigo-300">
                          {item.tag}
                        </Badge>
                      </div>
                      <p className="text-xs font-medium text-slate-200 leading-snug">{item.title}</p>
                      <div className="mt-3 pt-2 border-t border-white/[0.04] flex items-center justify-between text-[10px] text-slate-400">
                        <span className="flex items-center gap-1 text-indigo-400 font-medium">
                          <Bot className="w-3 h-3" /> {item.agent}
                        </span>
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </motion.div>
    </section>
  );
}
