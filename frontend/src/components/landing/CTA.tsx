'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Rocket } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CTA() {
  return (
    <section className="py-24 max-w-7xl mx-auto px-6 relative">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative rounded-3xl p-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl shadow-indigo-600/30 overflow-hidden"
      >
        <div className="glass-panel-glow rounded-[22px] p-10 sm:p-16 text-center relative overflow-hidden bg-[#0B0F19]/90">
          
          {/* Floating Background Glow Orbs */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-950/50 text-indigo-300 text-xs font-mono mb-6">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>TRANSFORM YOUR AGILE WORKFLOW TODAY</span>
            </div>

            <h2 className="font-heading font-extrabold text-4xl sm:text-6xl text-white tracking-tight leading-tight">
              Ready to Build <span className="text-gradient">Smarter Sprints?</span>
            </h2>

            <p className="mt-6 text-slate-300 text-base sm:text-xl font-normal leading-relaxed">
              Join hundreds of engineering teams shipping product 10x faster with autonomous AI agents. Setup takes under 2 minutes.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-medium text-lg px-10 py-7 rounded-xl shadow-2xl shadow-indigo-500/40 hover:scale-105 transition-all duration-300 group"
                >
                  <Rocket className="w-5 h-5 mr-2.5" />
                  <span>Start Free</span>
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>

              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto glass-panel border-white/10 hover:border-white/20 text-slate-200 hover:text-white font-medium text-lg px-10 py-7 rounded-xl"
              >
                Contact Sales
              </Button>
            </div>
          </div>

        </div>
      </motion.div>
    </section>
  );
}
