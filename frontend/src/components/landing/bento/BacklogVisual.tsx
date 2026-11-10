'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BacklogItem {
  id: string;
  title: string;
  roi: string;
  pts: string;
}

const INITIAL_ITEMS: BacklogItem[] = [
  { id: 'SF-104', title: 'Automated Jira & GitHub PR sync', roi: '9.8', pts: '5 pts' },
  { id: 'SF-108', title: 'Okta SAML 2.0 Auth handshake', roi: '9.4', pts: '8 pts' },
  { id: 'SF-112', title: 'Telemetry WebSocket reconnection pool', roi: '8.9', pts: '3 pts' },
];

export function BacklogVisual() {
  const [items, setItems] = React.useState<BacklogItem[]>(INITIAL_ITEMS);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) => {
        const next = [...prev];
        const moved = next.pop();
        if (moved) next.unshift(moved);
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-center gap-2 p-2 select-none">
      <div className="flex items-center justify-between px-1 mb-1 font-mono text-[10px] text-[#8A8A93] uppercase">
        <span>Dynamic Priority Stack</span>
        <span className="text-[#C6FF3D] flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF3D] animate-ping" />
          PO AGENT SORTING
        </span>
      </div>

      <div className="space-y-1.5">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            layout
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors ${
              index === 0
                ? 'bg-[#1A1A1D] border-[#C6FF3D]/30 shadow-sm'
                : 'bg-[#121214] border-[#26262A]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono text-[10px] text-[#7DD3FC] px-1.5 py-0.5 rounded bg-[#7DD3FC]/10 border border-[#7DD3FC]/20 shrink-0">
                {item.id}
              </span>
              <span className="text-xs text-[#EDEDEF] truncate font-medium">
                {item.title}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0 ml-2 font-mono text-[10px]">
              <span className="text-[#8A8A93]">{item.pts}</span>
              <span className="text-[#C6FF3D] font-bold">ROI {item.roi}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

