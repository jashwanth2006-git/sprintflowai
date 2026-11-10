'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import SectionLabel from '@/components/ui/SectionLabel';
import { fadeUp } from '@/lib/motion';

export default function FinalCta() {
  const router = useRouter();
  const [featureInput, setFeatureInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = featureInput.trim()
      ? `?feature=${encodeURIComponent(featureInput.trim())}`
      : '';
    router.push(`/register${query}`);
  };

  return (
    <section className="py-24 sm:py-32 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="relative rounded-3xl border border-signal/40 bg-surface p-8 sm:p-14 lg:p-16 overflow-hidden shadow-2xl shadow-signal/5"
        >
          {/* Subtle soft signal glow behind CTA */}
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-signal/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-signal/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="inline-block">
              <SectionLabel number="05" label="GET STARTED" />
            </div>

            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-text">
              Ready to put your sprint on autopilot?
            </h2>

            <p className="mt-4 text-muted text-base sm:text-lg">
              Join engineering teams who ship faster with autonomous sprint agents. Describe your feature below and watch the agents build your plan.
            </p>

            {/* Interactive Feature Prompt Input */}
            <form onSubmit={handleSubmit} className="mt-10 max-w-xl mx-auto">
              <div className="relative flex flex-col sm:flex-row items-stretch gap-2.5 p-2 rounded-2xl sm:rounded-full bg-surface-2 border border-line focus-within:border-signal/70 transition-colors">
                <input
                  type="text"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  placeholder="Describe your next feature… (e.g., Stripe subscription checkout)"
                  className="w-full bg-transparent px-4 py-3 text-sm text-text placeholder-muted/60 focus:outline-none font-sans"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl sm:rounded-full bg-signal text-signal-ink font-semibold text-sm hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-lg shadow-signal/20 cursor-pointer"
                >
                  <span>Plan it</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Secondary Link & Trust Row */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm">
              <a
                href="mailto:contact@sprintflowai.site"
                className="text-muted hover:text-text transition-colors flex items-center gap-1.5 font-mono text-xs"
              >
                <span>Talk to enterprise sales</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <span className="hidden sm:inline text-line">•</span>

              <div className="font-mono text-xs text-muted flex items-center gap-2">
                <span>Free 14-day trial</span>
                <span>·</span>
                <span>No credit card</span>
                <span>·</span>
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

