'use client';

import * as React from 'react';
import { motion, useInView } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

export function RiskVisual() {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className="w-full h-full flex flex-col justify-between p-2 select-none">
      <div className="flex items-center justify-between font-mono text-[10px] text-[#8A8A93] uppercase">
        <span className="flex items-center gap-1.5 text-[#FBBF24]">
          <AlertTriangle className="w-3 h-3 text-[#FBBF24]" />
          PREDICTIVE RADAR
        </span>
        <span className="text-[#8A8A93]">SF-101 DEPENDENCY</span>
      </div>

      {/* Sparkline Canvas */}
      <div className="py-2">
        <svg viewBox="0 0 200 50" className="w-full h-12 overflow-visible">
          {/* Safe Trajectory (Green) */}
          <motion.path
            d="M 0 38 L 40 32 L 80 35 L 120 22"
            fill="none"
            stroke="#34D399"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
          {/* Slippage Spike (Amber) */}
          <motion.path
            d="M 120 22 L 160 8 L 200 14"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="3 3"
            initial={{ pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.6, delay: 0.8, ease: 'easeOut' }}
          />
          {/* Spike Warning Dot */}
          {isInView && (
            <circle cx="160" cy="8" r="3.5" fill="#FBBF24" className="animate-ping" />
          )}
          <circle cx="160" cy="8" r="3.5" fill="#FBBF24" />
        </svg>
      </div>

      <div className="border-t border-[#26262A] pt-2 flex items-center justify-between font-mono text-[11px]">
        <span className="text-[#EDEDEF] font-semibold">Slippage warning 3 days early</span>
        <span className="text-[#FBBF24] font-bold">+18h risk</span>
      </div>
    </div>
  );
}

