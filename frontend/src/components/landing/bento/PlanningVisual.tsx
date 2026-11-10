'use client';

import * as React from 'react';
import { motion, useInView } from 'framer-motion';

export function PlanningVisual() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true });

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex flex-col justify-between p-2 select-none"
    >
      <div className="flex items-center justify-between font-mono text-[10px] text-[#8A8A93] uppercase">
        <span>Sprint 14 Allocation</span>
        <span className="text-[#34D399]">OPTIMAL LOAD</span>
      </div>

      <div className="my-auto py-2">
        <div className="flex items-baseline justify-between mb-2">
          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#EDEDEF] tracking-tight">
            4h meeting <span className="text-[#C6FF3D]">→ 40s</span>
          </div>
          <span className="font-mono text-sm text-[#C6FF3D] font-bold">82%</span>
        </div>

        {/* Capacity Bar */}
        <div className="w-full h-2 rounded-full bg-[#1A1A1D] border border-[#26262A] overflow-hidden p-0.5">
          <motion.div
            initial={{ width: 0 }}
            animate={isInView ? { width: '82%' } : { width: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="h-full rounded-full bg-[#C6FF3D]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-[#8A8A93] border-t border-[#26262A] pt-2">
        <span>6 ENGINEERS BALANCED</span>
        <span>42 / 51 STORY PTS</span>
      </div>
    </div>
  );
}

