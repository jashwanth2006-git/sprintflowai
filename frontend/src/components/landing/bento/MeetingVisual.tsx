'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export function MeetingVisual() {
  const [checked, setChecked] = React.useState<[boolean, boolean]>([true, false]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setChecked(([first, second]) => {
        if (first && !second) return [true, true];
        if (first && second) return [false, false];
        return [true, false];
      });
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between p-2 select-none font-mono">
      <div className="flex items-center justify-between text-[10px] text-[#8A8A93] uppercase">
        <span className="text-[#FDE68A]">AUDIO STANDUP INGESTION</span>
        <span className="text-[#34D399] flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
          PARSING
        </span>
      </div>

      {/* Audio Waveform */}
      <div className="flex items-center justify-center gap-1 py-1.5 h-8">
        {[18, 36, 12, 44, 28, 52, 20, 40, 16, 48, 24, 32].map((height, idx) => (
          <motion.div
            key={idx}
            animate={{
              height: [height * 0.4, height, height * 0.3],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              repeatType: 'reverse',
              delay: idx * 0.08,
            }}
            className="w-1 rounded-full bg-[#FDE68A]/70"
          />
        ))}
      </div>

      {/* Extracted Tasks checking off */}
      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center gap-2 p-1.5 rounded-lg bg-[#0A0A0B] border border-[#26262A]">
          <div
            className={`w-3.5 h-3.5 rounded flex items-center justify-center transition-colors ${
              checked[0] ? 'bg-[#34D399] text-[#0A0A0B]' : 'border border-[#26262A]'
            }`}
          >
            {checked[0] && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </div>
          <span className={checked[0] ? 'text-[#8A8A93] line-through' : 'text-[#EDEDEF]'}>
            Sync Okta metadata with dev workspace
          </span>
        </div>

        <div className="flex items-center gap-2 p-1.5 rounded-lg bg-[#0A0A0B] border border-[#26262A]">
          <div
            className={`w-3.5 h-3.5 rounded flex items-center justify-center transition-colors ${
              checked[1] ? 'bg-[#34D399] text-[#0A0A0B]' : 'border border-[#26262A]'
            }`}
          >
            {checked[1] && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </div>
          <span className={checked[1] ? 'text-[#8A8A93] line-through' : 'text-[#EDEDEF]'}>
            Tag QA Agent on regression suites
          </span>
        </div>
      </div>
    </div>
  );
}

