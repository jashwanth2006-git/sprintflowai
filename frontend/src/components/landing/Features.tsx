'use client';

import { motion } from 'framer-motion';
import { Sparkles, Users, CalendarCheck, ArrowUpRight, Zap, Target } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: Target,
      title: 'Intelligent Backlog',
      subtitle: 'AI prioritizes user stories automatically.',
      description:
        'Our Product Owner Agent analyzes customer feedback, strategic goals, and technical dependencies to automatically rank, refine, and break down backlog items into execution-ready epics.',
      gradient: 'from-blue-600 to-indigo-600',
      badge: 'Autonomous Prioritization',
    },
    {
      icon: Users,
      title: 'Multi-Agent Collaboration',
      subtitle: 'Specialized AI Agents coordinate every sprint.',
      description:
        'A team of specialized agents—Product Owner, Scrum Master, QA, Meeting, Knowledge, and Risk—work in tandem, sharing insights via event-driven orchestration.',
      gradient: 'from-indigo-600 to-purple-600',
      badge: 'Agent Mesh Architecture',
    },
    {
      icon: CalendarCheck,
      title: 'Automated Sprint Planning',
      subtitle: 'Create sprint goals, estimates and plans instantly.',
      description:
        'Eliminate 4-hour planning sessions. SprintFlow AI predicts team velocity, allocates story points, resolves capacity constraints, and generates balanced sprint plans in seconds.',
      gradient: 'from-purple-600 to-pink-600',
      badge: 'Instant Velocity Math',
    },
  ];

  return (
    <section id="features" className="py-24 max-w-7xl mx-auto px-6 relative">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs font-mono mb-4">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>CORE PLATFORM CAPABILITIES</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Supercharge Sprint Execution with{' '}
          <span className="text-gradient">Agentic Intelligence</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg">
          Designed for modern engineering teams who want to spend less time managing boards and more time shipping product.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feat, index) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              whileHover={{ y: -6 }}
              className="relative group rounded-3xl p-1 bg-gradient-to-b from-white/10 via-white/5 to-white/0 hover:from-indigo-500/30 hover:via-purple-500/20 hover:to-transparent transition-all duration-500"
            >
              <div className="glass-panel rounded-[22px] p-8 h-full flex flex-col justify-between border border-white/[0.08] relative overflow-hidden">
                {/* Top Glow Accent */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${feat.gradient} rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500`} />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${feat.gradient} p-0.5 shadow-lg shadow-indigo-500/20`}>
                      <div className="w-full h-full bg-[#0B0F19] rounded-[14px] flex items-center justify-center">
                        <Icon className="w-7 h-7 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 border border-white/10 px-2.5 py-1 rounded-full bg-slate-900/60">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-2xl text-white mb-2 group-hover:text-indigo-300 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-sm font-semibold text-indigo-400 mb-4">
                    {feat.subtitle}
                  </p>
                  <p className="text-slate-400 text-sm leading-relaxed font-normal">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
                  <span>Explore Workflow</span>
                  <ArrowUpRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
