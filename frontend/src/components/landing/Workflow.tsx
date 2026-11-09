'use client';

import { motion } from 'framer-motion';
import { Lightbulb, ListOrdered, CalendarCheck, Code2, TestTube, Rocket, BarChart3, ChevronRight, Sparkles } from 'lucide-react';

export default function Workflow() {
  const steps = [
    { title: 'Idea', icon: Lightbulb, desc: 'Feature requests & PRDs', color: 'from-blue-500 to-indigo-500' },
    { title: 'Backlog', icon: ListOrdered, desc: 'AI story decomposition', color: 'from-indigo-500 to-purple-500' },
    { title: 'Sprint Planning', icon: CalendarCheck, desc: 'Instant velocity math', color: 'from-purple-500 to-pink-500' },
    { title: 'Development', icon: Code2, desc: 'Context-aware assistance', color: 'from-pink-500 to-rose-500' },
    { title: 'Testing', icon: TestTube, desc: 'Auto QA & edge cases', color: 'from-cyan-500 to-blue-500' },
    { title: 'Deployment', icon: Rocket, desc: 'Continuous integration sync', color: 'from-emerald-500 to-teal-500' },
    { title: 'Analytics', icon: BarChart3, desc: 'Retrospective & insights', color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <section id="solutions" className="py-24 max-w-7xl mx-auto px-6 relative">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300 text-xs font-mono mb-4">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>END-TO-END SPRINT LIFECYCLE</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Seamless Workflow From <span className="text-gradient">Idea to Analytics</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg">
          SprintFlow AI orchestrates every step of the Agile pipeline seamlessly, giving teams complete visibility and zero manual friction.
        </p>
      </div>

      {/* Timeline Container */}
      <div className="relative mt-12">
        {/* Desktop Horizontal Connecting Glow Line */}
        <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-1 -translate-y-6 bg-slate-800 -z-10 rounded-full overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            whileInView={{ x: '100%' }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="w-1/2 h-full bg-gradient-to-r from-transparent via-cyan-400 to-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="relative flex flex-col items-center text-center group"
              >
                <div className="relative mb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${step.color} p-0.5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <div className="w-full h-full bg-[#0B0F19] rounded-[14px] flex items-center justify-center">
                      <Icon className="w-6 h-6 text-white group-hover:text-cyan-300 transition-colors" />
                    </div>
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 border border-white/10 text-[10px] font-mono text-slate-300 flex items-center justify-center font-bold">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="font-heading font-bold text-base text-white group-hover:text-indigo-300 transition-colors">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-normal leading-snug">
                  {step.desc}
                </p>

                {index < steps.length - 1 && (
                  <ChevronRight className="lg:hidden w-5 h-5 text-slate-600 mt-3" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
