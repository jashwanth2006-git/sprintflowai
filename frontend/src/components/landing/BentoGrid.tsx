'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { AgentMeshVisual } from './bento/AgentMeshVisual';
import { BacklogVisual } from './bento/BacklogVisual';
import { PlanningVisual } from './bento/PlanningVisual';
import { RiskVisual } from './bento/RiskVisual';
import { QaVisual } from './bento/QaVisual';
import { MeetingVisual } from './bento/MeetingVisual';
import { fadeUp, staggerContainer } from '@/lib/motion';

export function BentoGrid() {
  return (
    <section id="agents" className="py-24 max-w-6xl mx-auto px-6 relative">
      {/* Section Header */}
      <div className="max-w-2xl mb-14">
        <SectionLabel number="01" label="THE AGENT MESH" className="mb-3" />
        <h2 className="text-3xl sm:text-5xl font-extrabold text-[#EDEDEF] tracking-tight leading-tight">
          Six specialists. One shared brain.
        </h2>
        <p className="mt-4 text-[#8A8A93] text-base sm:text-lg leading-relaxed">
          Each agent owns a slice of the sprint and shares context with the others in real time.
        </p>
      </div>

      {/* 12-Column Asymmetric Bento Grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Card A: Agent Mesh (7 cols x 2 rows on desktop) */}
        <SpotlightCard className="lg:col-span-7 lg:row-span-2 p-6 flex flex-col justify-between">
          <div className="mb-4">
            <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
              LIVE AGENT COORDINATION
            </span>
            <h3 className="text-xl font-bold text-[#EDEDEF] mt-1">
              Event-Driven Agent Mesh
            </h3>
            <p className="text-xs text-[#8A8A93] mt-1">
              Agents emit and consume real-time sprint events through the centralized Knowledge RAG graph. Hover a node to inspect its autonomous role.
            </p>
          </div>

          <div className="my-auto">
            <AgentMeshVisual />
          </div>
        </SpotlightCard>

        {/* Card B: Backlog Refinement (5 cols x 1 row) */}
        <SpotlightCard className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div className="mb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
              PRODUCT OWNER AGENT
            </span>
            <h3 className="text-lg font-bold text-[#EDEDEF] mt-0.5">
              Intelligent Backlog Prioritization
            </h3>
          </div>
          <div className="h-44">
            <BacklogVisual />
          </div>
        </SpotlightCard>

        {/* Card C: Sprint Planning in Seconds (5 cols x 1 row) */}
        <SpotlightCard className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div className="mb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
              SCRUM MASTER AGENT
            </span>
            <h3 className="text-lg font-bold text-[#EDEDEF] mt-0.5">
              Capacity Math & Velocity
            </h3>
          </div>
          <div className="h-32">
            <PlanningVisual />
          </div>
        </SpotlightCard>

        {/* Card D: Risk Agent (4 cols x 1 row) */}
        <SpotlightCard className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div className="mb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
              RISK AGENT
            </span>
            <h3 className="text-base font-bold text-[#EDEDEF] mt-0.5">
              Bottleneck & Drift Radar
            </h3>
          </div>
          <div className="h-32">
            <RiskVisual />
          </div>
        </SpotlightCard>

        {/* Card E: QA Agent (4 cols x 1 row) */}
        <SpotlightCard className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div className="mb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
              QA AGENT
            </span>
            <h3 className="text-base font-bold text-[#EDEDEF] mt-0.5">
              Zero-Touch Test Generation
            </h3>
          </div>
          <div className="h-32">
            <QaVisual />
          </div>
        </SpotlightCard>

        {/* Card F: Meeting Agent (4 cols x 1 row) */}
        <SpotlightCard className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div className="mb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
              MEETING AGENT
            </span>
            <h3 className="text-base font-bold text-[#EDEDEF] mt-0.5">
              Voice & Chat Synthesis
            </h3>
          </div>
          <div className="h-32">
            <MeetingVisual />
          </div>
        </SpotlightCard>
      </motion.div>
    </section>
  );
}

export default BentoGrid;


