'use client';

import { motion } from 'framer-motion';

interface BillingToggleProps {
  billingCycle: 'monthly' | 'yearly';
  onChange: (cycle: 'monthly' | 'yearly') => void;
}

export default function BillingToggle({ billingCycle, onChange }: BillingToggleProps) {
  return (
    <div className="flex items-center justify-center my-10 relative z-10 px-4">
      <div className="relative p-1.5 rounded-full border border-line bg-surface flex items-center gap-1 shadow-lg">
        
        {/* Monthly Button */}
        <button
          onClick={() => onChange('monthly')}
          className={`relative px-6 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 cursor-pointer ${
            billingCycle === 'monthly' ? 'text-signal-ink' : 'text-muted hover:text-text'
          }`}
        >
          {billingCycle === 'monthly' && (
            <motion.div
              layoutId="activeBillingPill"
              className="absolute inset-0 bg-signal rounded-full shadow-sm -z-10"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          Monthly
        </button>

        {/* Yearly Button */}
        <button
          onClick={() => onChange('yearly')}
          className={`relative px-6 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
            billingCycle === 'yearly' ? 'text-signal-ink' : 'text-muted hover:text-text'
          }`}
        >
          {billingCycle === 'yearly' && (
            <motion.div
              layoutId="activeBillingPill"
              className="absolute inset-0 bg-signal rounded-full shadow-sm -z-10"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span>Yearly</span>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-bold ${
            billingCycle === 'yearly' ? 'bg-signal-ink text-signal' : 'bg-surface-2 text-signal border border-signal/30'
          }`}>
            Save 20%
          </span>
        </button>

      </div>
    </div>
  );
}
