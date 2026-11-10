'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, Zap } from 'lucide-react';
import SectionLabel from '@/components/ui/SectionLabel';

export default function PricingHero() {
  return (
    <div className="text-center max-w-4xl mx-auto pt-16 pb-6 relative z-10 px-4">
      {/* Section Label */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 inline-block"
      >
        <SectionLabel number="01" label="FLEXIBLE PRICING" />
      </motion.div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="font-bold text-4xl sm:text-6xl md:text-7xl tracking-tight text-text leading-[1.1] max-w-4xl mx-auto"
      >
        Choose the <span className="text-signal">perfect plan</span> for every team
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-6 text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed font-normal"
      >
        Scale your Agile workflow with autonomous AI agents. Start free and upgrade whenever your team needs dedicated capacity.
      </motion.p>

      {/* Trust Badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-6 font-mono text-xs text-muted"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-signal" />
          <span>14-Day Free Trial</span>
        </div>
        <span className="text-line">·</span>
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-signal" />
          <span>Instant Provisioning</span>
        </div>
        <span className="text-line">·</span>
        <div>
          <span>Cancel Anytime</span>
        </div>
      </motion.div>
    </div>
  );
}

