'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, BarChart3, LineChart, Gauge, Calendar, CheckSquare, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState('Sprint Dashboard');

  const tabs = [
    { name: 'Sprint Dashboard', icon: LayoutDashboard },
    { name: 'Analytics', icon: BarChart3 },
    { name: 'Burndown', icon: LineChart },
    { name: 'Velocity', icon: Gauge },
    { name: 'Calendar', icon: Calendar },
    { name: 'Task Assignment', icon: CheckSquare },
  ];

  return (
    <section className="py-24 max-w-7xl mx-auto px-6 relative">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs font-mono mb-4">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>ENTERPRISE INTERFACE</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Designed for Clarity, Built for <span className="text-gradient">Speed</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg">
          Experience an intuitive, high-performance workspace engineered for modern product managers and engineering leaders.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'glass-panel text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* MacBook Mockup Frame */}
      <div className="relative mx-auto max-w-5xl">
        <div className="rounded-3xl p-3 sm:p-5 bg-slate-900 border border-white/10 shadow-2xl shadow-indigo-950/80">
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/[0.08] p-6 bg-[#0B0F19]">
            
            {/* Header Mockup */}
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
              <div className="flex items-center gap-3">
                <span className="font-heading font-bold text-lg text-white">Sprint 14 Workspace</span>
                <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs">
                  {activeTab}
                </Badge>
              </div>
              <div className="text-xs font-mono text-slate-400">
                Sprint Target: <span className="text-emerald-400">Oct 28 Deadline</span>
              </div>
            </div>

            {/* Dynamic Content based on Active Tab */}
            {activeTab === 'Sprint Dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div className="bg-slate-900/80 rounded-xl p-5 border border-white/[0.06]">
                    <h4 className="text-sm font-semibold text-white mb-3">Burndown Trajectory (Sprint 14)</h4>
                    <div className="h-40 w-full flex items-end justify-between gap-2 pt-6">
                      {[100, 85, 72, 60, 45, 30, 18, 5].map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2">
                          <div
                            className="w-full bg-gradient-to-t from-indigo-600 to-cyan-400 rounded-t-sm transition-all duration-500"
                            style={{ height: `${val}%` }}
                          />
                          <span className="text-[9px] font-mono text-slate-500">D{i + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-900/80 rounded-xl p-5 border border-white/[0.06]">
                    <h4 className="text-sm font-semibold text-white mb-2">AI Standup Digest</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      "Backend API refactoring is complete. Risk Agent identified zero slippages for today's deployment."
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-indigo-400">
                      <span>98% Confidence</span>
                      <span className="text-emerald-400">On Track</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab !== 'Sprint Dashboard' && (
              <div className="py-16 text-center">
                <BarChart3 className="w-12 h-12 text-indigo-400 mx-auto mb-4 animate-bounce" />
                <h4 className="font-heading font-bold text-xl text-white">{activeTab} View</h4>
                <p className="text-slate-400 text-sm mt-2">
                  Real-time synchronization across {activeTab.toLowerCase()} analytics & autonomous AI tracking.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
