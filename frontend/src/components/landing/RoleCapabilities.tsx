'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Shield, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';

const ROLES = [
  {
    role: 'Product Owner',
    color: 'from-blue-600 to-indigo-600',
    borderColor: 'border-blue-500/30',
    tag: 'Backlog Grooming',
    tagVariant: 'cyan' as const,
    headline: 'Eliminate backlog refinement drag',
    description:
      'Product Owner Agent automatically breaks high-level features into granular user stories with Gherkin acceptance criteria and ROI rankings.',
    features: ['Instant Story Decomposition', 'Gherkin Criteria Generation', 'Feature ROI Matrix'],
  },
  {
    role: 'Scrum Master',
    color: 'from-indigo-600 to-purple-600',
    borderColor: 'border-purple-500/30',
    tag: 'Sprint Orchestration',
    tagVariant: 'purple' as const,
    headline: 'Autonomous standups & velocity math',
    description:
      'Scrum Master Agent compiles voice standups into Slack summaries, balances team story points, and spots sprint blockers before velocity drops.',
    features: ['Voice Standup Digest', 'Capacity Load Balancing', 'Predictive Burndown Forecasts'],
  },
  {
    role: 'Developer',
    color: 'from-emerald-600 to-teal-600',
    borderColor: 'border-emerald-500/30',
    tag: 'Focus & Code Flow',
    tagVariant: 'emerald' as const,
    headline: 'Context-aware coding & PR sync',
    description:
      'Developers get instant access to codebase architecture decisions via Knowledge Agent, with automatic GitHub pull request status tracking.',
    features: ['Codebase RAG Semantic Search', 'GitHub PR Webhook Sync', 'Task Focus Timers'],
  },
  {
    role: 'QA Engineer',
    color: 'from-amber-600 to-rose-600',
    borderColor: 'border-amber-500/30',
    tag: 'Automated Testing',
    tagVariant: 'amber' as const,
    headline: 'Zero-touch test scenario generation',
    description:
      'QA Agent reads feature acceptance criteria and writes end-to-end Playwright tests, edge condition checks, and regression scripts automatically.',
    features: ['Spec to Playwright Scripts', 'Edge Case Analysis', 'Regression Risk Radar'],
  },
  {
    role: 'Project Manager',
    color: 'from-cyan-600 to-blue-600',
    borderColor: 'border-cyan-500/30',
    tag: 'Portfolio Health',
    tagVariant: 'cyan' as const,
    headline: 'Executive visibility & delivery confidence',
    description:
      'Risk Agent detects dependencies, code review lag, and scope creep across all squads to guarantee on-time release milestones.',
    features: ['Cross-Squad Portfolio Health', 'PR Lag & Blocker Warnings', 'One-Click Retrospective Reports'],
  },
  {
    role: 'Team Lead',
    color: 'from-purple-600 to-pink-600',
    borderColor: 'border-purple-500/30',
    tag: 'Capacity Orchestration',
    tagVariant: 'purple' as const,
    headline: 'Balanced engineering workloads',
    description:
      'Monitor engineer capacity in real-time, prevent burnout with AI rebalancing recommendations, and enforce architectural quality gates.',
    features: ['Live Capacity Visualizer', 'Workload Imbalance Alerts', 'Architectural Quality Gates'],
  },
];

export function RoleCapabilities() {
  return (
    <section className="py-24 max-w-7xl mx-auto px-6 relative">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs font-mono mb-4">
          <Shield className="w-3.5 h-3.5 text-cyan-400" />
          <span>ROLE-BASED COCKPIT</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Tailored Capabilities for <span className="text-gradient">Every Agile Role</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg font-normal">
          Whether you are refining user stories, committing code, verifying edge cases, or steering portfolios, SprintFlow AI equips your role with specialized agentic workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ROLES.map((role, idx) => (
          <motion.div
            key={role.role}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
          >
            <GlassCard
              hoverEffect
              className="p-6 h-full flex flex-col justify-between border-white/10 group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant={role.tagVariant} size="sm">
                    {role.tag}
                  </Badge>
                  <span className="text-[10px] font-mono text-slate-500">
                    SprintFlow Role
                  </span>
                </div>

                <h3 className="font-heading font-bold text-xl text-white group-hover:text-indigo-300 transition-colors mb-1">
                  {role.role}
                </h3>
                <p className="text-xs font-semibold text-indigo-400 mb-3">
                  {role.headline}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed font-normal mb-6">
                  {role.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.06] space-y-2">
                {role.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
