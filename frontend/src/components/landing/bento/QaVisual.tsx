'use client';

import * as React from 'react';
import { motion } from 'framer-motion';

export function QaVisual() {
  const [stage, setStage] = React.useState<'spec' | 'code'>('spec');

  React.useEffect(() => {
    const timer = setInterval(() => {
      setStage((prev) => (prev === 'spec' ? 'code' : 'spec'));
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between p-2 select-none font-mono">
      <div className="flex items-center justify-between text-[10px] text-[#8A8A93] uppercase">
        <span className="text-[#FCA5A5]">QA AGENT SYNTHESIS</span>
        <span className="text-[#8A8A93]">{stage === 'spec' ? 'INPUT: GHERKIN' : 'OUTPUT: PLAYWRIGHT'}</span>
      </div>

      <div className="my-auto py-2 bg-[#0A0A0B] rounded-xl p-3 border border-[#26262A] text-[11px] overflow-hidden min-h-[72px] flex items-center">
        {stage === 'spec' ? (
          <motion.div
            key="spec"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[#8A8A93] leading-relaxed"
          >
            <span className="text-[#C6FF3D]">Scenario:</span> User attempts SSO login with expired IdP token <span className="text-[#FCA5A5]">→ 401 redirect</span>
          </motion.div>
        ) : (
          <motion.div
            key="code"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-1 w-full"
          >
            <div className="text-[#7DD3FC]">
              test(<span className="text-[#FDE68A]">&apos;sso redirect on expired token&apos;</span>, <span className="text-[#C4B5FD]">async</span> (&#123; page &#125;) =&gt; &#123;
            </div>
            <div className="pl-3 text-[#EDEDEF]">
              <span className="text-[#C4B5FD]">await</span> page.goto(<span className="text-[#FDE68A]">&apos;/auth/sso&apos;</span>);
            </div>
            <div className="pl-3 text-[#34D399]">
              expect(page.url()).toContain(<span className="text-[#FDE68A]">&apos;/login?expired=1&apos;</span>);
            </div>
          </motion.div>
        )}
      </div>

      <div className="border-t border-[#26262A] pt-2 flex items-center justify-between text-[10px] text-[#8A8A93]">
        <span>SPEC TO TEST CODE</span>
        <span className="text-[#34D399]">11 SUITES COMPILED</span>
      </div>
    </div>
  );
}

