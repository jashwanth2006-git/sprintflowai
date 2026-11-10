'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ShieldCheck, GitPullRequest, Search, Activity, Users, AlertCircle } from 'lucide-react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ROLE_SHOWCASE } from '@/lib/landing-content';

export function RoleShowcase() {
  const [activeRoleKey, setActiveRoleKey] = React.useState<string>('po');
  const activeRole = ROLE_SHOWCASE[activeRoleKey] || ROLE_SHOWCASE.po;

  return (
    <section id="roles" className="py-24 max-w-6xl mx-auto px-6 relative">
      <div className="mb-12">
        <SectionLabel number="03" label="BUILT FOR EVERY ROLE" className="mb-3" />
        <h2 className="text-3xl sm:text-5xl font-extrabold text-[#EDEDEF] tracking-tight leading-tight">
          Same sprint. The view you need.
        </h2>
        <p className="mt-4 text-[#8A8A93] text-base sm:text-lg">
          Specialized cockpit views designed for each member of the engineering organization.
        </p>
      </div>

      {/* Role Switcher Tabs (Mono Pills with Sliding layoutId indicator) */}
      <div
        role="tablist"
        aria-label="Role cockpit selector"
        className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[#121214] border border-[#26262A] w-fit mb-10 select-none"
      >
        {Object.values(ROLE_SHOWCASE).map((role) => {
          const isActive = activeRoleKey === role.id;
          return (
            <button
              key={role.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveRoleKey(role.id)}
              className={`relative px-4 py-2 rounded-full font-mono text-xs font-semibold transition-colors z-10 cursor-pointer ${
                isActive ? 'text-[#0A0A0B]' : 'text-[#8A8A93] hover:text-[#EDEDEF]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeRoleTabPill"
                  className="absolute inset-0 rounded-full bg-[#C6FF3D] -z-10 shadow-md shadow-[#C6FF3D]/20"
                  transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                />
              )}
              <span>{role.label}</span>
            </button>
          );
        })}
      </div>

      {/* Two Column Cockpit Layout: Left Bullet Benefits, Right Window Frame */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: 3 Bullet Benefits for the Active Role */}
        <div className="lg:col-span-4 space-y-6">
          <div className="font-mono text-xs text-[#C6FF3D] uppercase tracking-wider font-bold">
            {activeRole.badge}
          </div>
          <h3 className="text-2xl font-bold text-[#EDEDEF]">
            {activeRole.title}
          </h3>

          <div className="space-y-3 pt-2">
            {activeRole.bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#C6FF3D]/10 border border-[#C6FF3D]/30 flex items-center justify-center shrink-0 mt-0.5 text-[#C6FF3D]">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <p className="text-xs sm:text-sm text-[#8A8A93] leading-relaxed">
                  {bullet}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Large Application Window Frame */}
        <div className="lg:col-span-8 rounded-2xl bg-[#121214] border border-[#26262A] p-5 sm:p-6 shadow-2xl relative overflow-hidden min-h-[380px]">
          
          {/* Header Bar of Cockpit Window */}
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#26262A] font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#26262A]" />
              <span className="text-[#8A8A93]">workspace // sprint-14</span>
              <span className="text-[#26262A]">/</span>
              <span className="text-[#EDEDEF] font-bold">{activeRole.label}</span>
            </div>
            <span className="text-[#34D399] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
              SYNCHRONIZED
            </span>
          </div>

          {/* Dynamic Content Views */}
          <AnimatePresence mode="wait">
            {activeRoleKey === 'po' && (
              <motion.div
                key="po"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-2 font-mono"
              >
                {[
                  { id: 'SF-104', title: 'Okta SSO Enterprise SAML integration', roi: '9.8', pts: '8 pts', status: 'Approved' },
                  { id: 'SF-108', title: 'WebSocket Telemetry auto-rebalancer', roi: '9.2', pts: '5 pts', status: 'In Review' },
                  { id: 'SF-112', title: 'PostgreSQL pgvector semantic RAG index', roi: '8.8', pts: '13 pts', status: 'Backlog' },
                ].map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-[#0A0A0B] border border-[#26262A] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-[#7DD3FC] font-bold">{item.id}</span>
                      <span className="text-[#EDEDEF] font-sans font-medium">{item.title}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-[#8A8A93]">{item.pts}</span>
                      <span className="text-[#C6FF3D] font-bold">ROI {item.roi}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeRoleKey === 'sm' && (
              <motion.div
                key="sm"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-xl bg-[#0A0A0B] border border-[#26262A]">
                  <div className="flex justify-between items-center mb-3 font-mono text-xs">
                    <span className="text-[#8A8A93]">BURNDOWN VELOCITY (42/51 PTS)</span>
                    <span className="text-[#34D399]">ON SCHEDULE</span>
                  </div>
                  <div className="h-28 w-full flex items-end justify-between gap-2 pt-2">
                    {[100, 84, 70, 58, 42, 28, 12].map((val, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                        <div
                          className="w-full bg-[#C6FF3D] rounded-t transition-all"
                          style={{ height: `${val}%`, opacity: 0.4 + idx * 0.1 }}
                        />
                        <span className="font-mono text-[9px] text-[#8A8A93]">D{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#26262A] text-xs font-mono text-[#8A8A93]">
                  <span className="text-[#C4B5FD] font-bold">[STANDUP DIGEST]</span> 5 PRs merged yesterday · 0 sprint blockers detected.
                </div>
              </motion.div>
            )}

            {activeRoleKey === 'dev' && (
              <motion.div
                key="dev"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-3 font-mono text-xs"
              >
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#0A0A0B] border border-[#26262A]">
                  <Search className="w-3.5 h-3.5 text-[#86EFAC]" />
                  <span className="text-[#8A8A93]">RAG Search:</span>
                  <span className="text-[#EDEDEF]">auth session token lifetime</span>
                </div>

                <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#26262A] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#86EFAC] font-bold">TASK FOCUS: SF-104</span>
                    <span className="text-[#C6FF3D]">01:42:15 LOGGED</span>
                  </div>
                  <p className="text-xs font-sans text-[#EDEDEF]">
                    Implement PKCE authorization code exchange on callback router.
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-[#8A8A93]">
                    <span className="flex items-center gap-1 text-[#7DD3FC]">
                      <GitPullRequest className="w-3 h-3" /> PR #84 (Passing)
                    </span>
                    <span>· Branch: feat/okta-sso</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeRoleKey === 'qa' && (
              <motion.div
                key="qa"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-2 font-mono text-xs"
              >
                {[
                  { name: 'e2e/sso-redirect.spec.ts', status: 'PASS', dur: '420ms', color: 'text-[#34D399]' },
                  { name: 'e2e/token-refresh-error.spec.ts', status: 'PASS', dur: '180ms', color: 'text-[#34D399]' },
                  { name: 'e2e/session-boundary-tamper.spec.ts', status: 'PASS', dur: '310ms', color: 'text-[#34D399]' },
                  { name: 'e2e/edge-case-offline-sync.spec.ts', status: 'QUEUED', dur: 'Pending', color: 'text-[#FBBF24]' },
                ].map((test, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[#0A0A0B] border border-[#26262A] flex items-center justify-between">
                    <span className="text-[#EDEDEF]">{test.name}</span>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-[#8A8A93]">{test.dur}</span>
                      <span className={`font-bold ${test.color}`}>{test.status}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeRoleKey === 'pm' && (
              <motion.div
                key="pm"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-2 font-mono text-xs"
              >
                {[
                  { squad: 'Core Telemetry Squad', progress: '94%', health: 'HEALTHY', color: 'text-[#34D399]' },
                  { squad: 'Identity & Auth Squad', progress: '82%', health: 'HEALTHY', color: 'text-[#34D399]' },
                  { squad: 'Analytics & Reporting', progress: '61%', health: 'AT RISK', color: 'text-[#FBBF24]' },
                ].map((sq, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#0A0A0B] border border-[#26262A] flex items-center justify-between">
                    <div>
                      <div className="text-[#EDEDEF] font-sans font-bold">{sq.squad}</div>
                      <div className="text-[10px] text-[#8A8A93] mt-0.5">Sprint 14 Milestone Progress: {sq.progress}</div>
                    </div>
                    <span className={`font-bold text-[11px] ${sq.color}`}>{sq.health}</span>
                  </div>
                ))}
              </motion.div>
            )}

            {activeRoleKey === 'lead' && (
              <motion.div
                key="lead"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-2 font-mono text-xs"
              >
                <div className="p-3 rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/30 flex items-center gap-2 text-[#FBBF24]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Workload Imbalance Alert: Alex is assigned 18 pts (capacity 12 pts). Recommend rebalancing SF-108 to David.</span>
                </div>

                {[
                  { dev: 'Alex R. (Senior Dev)', pts: '18 / 12 pts', load: '150% (High)', color: 'text-[#F87171]' },
                  { dev: 'David K. (Full-Stack)', pts: '7 / 12 pts', load: '58% (Available)', color: 'text-[#34D399]' },
                  { dev: 'Sarah M. (QA Lead)', pts: '10 / 10 pts', load: '100% (Balanced)', color: 'text-[#EDEDEF]' },
                ].map((row, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[#0A0A0B] border border-[#26262A] flex items-center justify-between">
                    <span className="text-[#EDEDEF]">{row.dev}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[#8A8A93]">{row.pts}</span>
                      <span className={`font-bold text-[11px] ${row.color}`}>{row.load}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}

export default RoleShowcase;


