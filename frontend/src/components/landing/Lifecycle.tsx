'use client';

import * as React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { LIFECYCLE_PHASES } from '@/lib/landing-content';

export function Lifecycle() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [activePhaseIndex, setActivePhaseIndex] = React.useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  // Update active phase based on scroll progress
  React.useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      const idx = Math.min(
        LIFECYCLE_PHASES.length - 1,
        Math.floor(v * LIFECYCLE_PHASES.length)
      );
      setActivePhaseIndex(idx);
    });
  }, [scrollYProgress]);

  const activePhase = LIFECYCLE_PHASES[activePhaseIndex] || LIFECYCLE_PHASES[0];

  return (
    <section
      ref={containerRef}
      id="lifecycle"
      className="py-24 max-w-6xl mx-auto px-6 relative"
    >
      <div className="mb-14">
        <SectionLabel number="02" label="IDEA TO INSIGHT" className="mb-3" />
        <h2 className="text-3xl sm:text-5xl font-extrabold text-[#EDEDEF] tracking-tight leading-tight">
          One loop. Every phase covered.
        </h2>
        <p className="mt-4 text-[#8A8A93] text-base sm:text-lg">
          From unshaped raw customer notes to automated QA passes and real-time retrospectives.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Side: Pinned Active Step Card (Desktop sticky) */}
        <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-4">
          <div className="p-8 rounded-2xl bg-[#121214] border border-[#26262A] shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-3xl font-extrabold text-[#C6FF3D]">
                {activePhase.step}
              </span>
              <span
                className="font-mono text-xs px-2.5 py-1 rounded-full border"
                style={{
                  color: activePhase.leadColor,
                  borderColor: `${activePhase.leadColor}40`,
                  backgroundColor: `${activePhase.leadColor}15`,
                }}
              >
                LEAD: {activePhase.leadAgent}
              </span>
            </div>

            <motion.div
              key={activePhase.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <h3 className="text-2xl font-bold text-[#EDEDEF] mb-3">
                {activePhase.title}
              </h3>
              <p className="text-sm text-[#8A8A93] leading-relaxed">
                {activePhase.desc}
              </p>
            </motion.div>
          </div>

          <div className="font-mono text-xs text-[#8A8A93] px-2 flex items-center justify-between">
            <span>SCROLL TO ADVANCE PHASES</span>
            <span className="text-[#C6FF3D] font-bold">
              {activePhaseIndex + 1} OF {LIFECYCLE_PHASES.length}
            </span>
          </div>
        </div>

        {/* Right Side: Vertical Track of 7 Phases */}
        <div className="lg:col-span-7 relative pl-6 sm:pl-8 space-y-12">
          {/* Background Track Line */}
          <div className="absolute top-2 bottom-2 left-2 sm:left-3 w-[2px] bg-[#26262A]" />

          {/* Active Signal Progress Line */}
          <motion.div
            style={{ height: lineHeight }}
            className="absolute top-2 left-2 sm:left-3 w-[2px] bg-[#C6FF3D] origin-top"
          />

          {LIFECYCLE_PHASES.map((item, idx) => {
            const isActive = activePhaseIndex === idx;
            return (
              <div
                key={item.step}
                onClick={() => setActivePhaseIndex(idx)}
                className={`relative pl-6 cursor-pointer transition-all ${
                  isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'
                }`}
              >
                {/* Track Node Indicator */}
                <div
                  className={`absolute -left-[19px] sm:-left-[23px] top-1.5 w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    isActive
                      ? 'bg-[#C6FF3D] border-[#0A0A0B] shadow-md shadow-[#C6FF3D]/50 scale-125'
                      : 'bg-[#121214] border-[#26262A]'
                  }`}
                />

                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-[#C6FF3D] font-bold">
                    PHASE {item.step}
                  </span>
                  <span className="text-xs text-[#8A8A93]">·</span>
                  <span className="font-mono text-xs text-[#EDEDEF] font-semibold">
                    {item.phase}
                  </span>
                </div>

                <h4 className="text-lg font-bold text-[#EDEDEF]">
                  {item.title}
                </h4>
                <p className="text-xs text-[#8A8A93] mt-1 max-w-lg leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Lifecycle;


