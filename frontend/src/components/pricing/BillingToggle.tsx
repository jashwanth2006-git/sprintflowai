'use client';

import { motion } from 'framer-motion';

interface BillingToggleProps {
  billingCycle: 'monthly' | 'yearly';
  onChange: (cycle: 'monthly' | 'yearly') => void;
}

export default function BillingToggle({ billingCycle, onChange }: BillingToggleProps) {
  return (
    <div className="flex items-center justify-center my-10 relative z-10 px-4">
      <div className="relative p-1.5 rounded-full glass-panel border border-white/10 bg-slate-950/60 backdrop-blur-xl flex items-center gap-1 shadow-2xl">
        
        {/* Monthly Button */}
        <button
          onClick={() => onChange('monthly')}
          className={`relative px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
            billingCycle === 'monthly' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {billingCycle === 'monthly' && (
            <motion.div
              layoutId="activeBillingPill"
              className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full shadow-lg shadow-indigo-600/30 -z-10"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          Monthly
        </button>

        {/* Yearly Button */}
        <button
          onClick={() => onChange('yearly')}
          className={`relative px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
            billingCycle === 'yearly' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {billingCycle === 'yearly' && (
            <motion.div
              layoutId="activeBillingPill"
              className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full shadow-lg shadow-indigo-600/30 -z-10"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span>Yearly</span>
          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
            Save 20%
          </span>
        </button>

      </div>
    </div>
  );
}
