'use client';

import { motion } from 'framer-motion';
import { Bot, Zap, FileCode, MessageSquare, BookOpen, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Agents() {
  const agentList = [
    {
      name: 'Product Owner Agent',
      icon: Bot,
      tagline: 'Autonomous Backlog Grooming',
      description:
        'Analyzes product requirements, extracts user stories, generates acceptance criteria, and ranks tickets based on business value and ROI.',
      capabilities: ['Backlog Refinement', 'Acceptance Criteria Generation', 'Feature Prioritization Matrix'],
      gradient: 'from-blue-600 to-indigo-600',
    },
    {
      name: 'Scrum Master Agent',
      icon: Zap,
      tagline: 'Sprint Orchestration & Standups',
      description:
        'Facilitates standups, detects sprint bottlenecks, tracks velocity drift, and automatically rebalances workloads across engineers.',
      capabilities: ['Automated Standups', 'Capacity & Allocation', 'Velocity Forecasts'],
      gradient: 'from-indigo-600 to-purple-600',
    },
    {
      name: 'QA Agent',
      icon: FileCode,
      tagline: 'Automated Test Scenario Generation',
      description:
        'Parses feature specifications to auto-generate end-to-end test cases, edge condition checks, and cypress/playwright script drafts.',
      capabilities: ['Spec to Test Generation', 'Edge Case Analysis', 'Regression Risk Mapping'],
      gradient: 'from-purple-600 to-pink-600',
    },
    {
      name: 'Meeting Agent',
      icon: MessageSquare,
      tagline: 'Voice & Chat Intelligence',
      description:
        'Summarizes Zoom calls, Google Meet sessions, and Slack threads into actionable task items directly mapped to sprint tickets.',
      capabilities: ['Action Item Extraction', 'Standup Transcription', 'Slack Integration Sync'],
      gradient: 'from-cyan-600 to-blue-600',
    },
    {
      name: 'Knowledge Agent',
      icon: BookOpen,
      tagline: 'Instant Team Knowledge Base',
      description:
        'Indexes your codebase, API docs, and PR history to answer technical questions and prevent redundant architectural decisions.',
      capabilities: ['Codebase RAG Index', 'PR Pattern Analysis', 'Architectural Guidance'],
      gradient: 'from-emerald-600 to-teal-600',
    },
    {
      name: 'Risk Agent',
      icon: ShieldAlert,
      tagline: 'Predictive Bottleneck Prevention',
      description:
        'Monitors PR review times, code churn, and dependency blockers to flag high-risk sprint items before deadlines are missed.',
      capabilities: ['Sprint Slippage Warnings', 'Code Churn Monitoring', 'Dependency Graph Risk'],
      gradient: 'from-amber-600 to-rose-600',
    },
  ];

  return (
    <section id="agents" className="py-24 max-w-7xl mx-auto px-6 relative">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-950/40 text-purple-300 text-xs font-mono mb-4">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>AUTONOMOUS AGENT FORCE</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Meet Your Squad of <span className="text-gradient">Specialized AI Agents</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg">
          Each agent operates autonomously within its domain while maintaining continuous context synchronization across the entire sprint lifecycle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agentList.map((agent, index) => {
          const Icon = agent.icon;
          return (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="relative group rounded-2xl p-[1px] bg-gradient-to-b from-white/15 via-white/5 to-transparent hover:from-indigo-500/40 hover:to-purple-500/30 transition-all duration-300"
            >
              <div className="glass-panel rounded-[15px] p-6 h-full flex flex-col justify-between border border-white/[0.08] relative">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${agent.gradient} p-0.5 shadow-md`}>
                      <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 rounded-full">
                      Active Agent
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-xl text-white group-hover:text-indigo-300 transition-colors">
                    {agent.name}
                  </h3>
                  <p className="text-xs font-semibold text-indigo-400 mb-3">{agent.tagline}</p>
                  <p className="text-slate-400 text-xs leading-relaxed mb-6 font-normal">
                    {agent.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] space-y-2">
                  {agent.capabilities.map((cap) => (
                    <div key={cap} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
