'use client';

import { motion } from 'framer-motion';
import { Sparkles, ShieldCheck, Zap } from 'lucide-react';

export default function PricingHero() {
  return (
    <div className="text-center max-w-4xl mx-auto pt-16 pb-6 relative z-10 px-4">
      {/* Small Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs sm:text-sm font-medium mb-8 shadow-lg shadow-indigo-500/10 backdrop-blur-xl"
      >
        <Sparkles className="w-4 h-4 text-cyan-400" />
        <span className="font-mono tracking-wide">💎 FLEXIBLE PRICING</span>
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping ml-1" />
      </motion.div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="font-heading font-extrabold text-4xl sm:text-6xl md:text-7xl tracking-tight text-white leading-[1.1] max-w-4xl mx-auto"
      >
        Choose the{' '}
        <span className="text-gradient relative inline-block">
          Perfect Plan
          <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full shadow-lg shadow-indigo-500/50" />
        </span>{' '}
        for Every Team
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-6 text-base sm:text-xl text-slate-300/90 max-w-2xl mx-auto leading-relaxed font-normal"
      >
        Scale your Agile workflow with powerful AI agents. Start for free and upgrade whenever your team grows.
      </motion.p>

      {/* Trust Badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-400 font-medium"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>14-Day Free Trial</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" />
          <span>Instant Setup</span>
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>Cancel Anytime</span>
        </div>
      </motion.div>
    </div>
  );
}
