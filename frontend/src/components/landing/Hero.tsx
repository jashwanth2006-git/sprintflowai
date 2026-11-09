'use client';

import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Bot, Zap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Hero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-44 md:pb-28 overflow-hidden">
      {/* Background Aurora / Mesh Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-tr from-blue-600/30 via-indigo-600/30 to-purple-600/30 rounded-full blur-[120px] opacity-70 animate-pulse-glow" />
        <div className="absolute top-[200px] left-[10%] w-[350px] h-[350px] bg-cyan-500/15 rounded-full blur-[100px]" />
        <div className="absolute top-[250px] right-[10%] w-[400px] h-[400px] bg-purple-600/20 rounded-full blur-[110px]" />
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:32px_32px] opacity-25" />
      </div>

      <div className="max-w-5xl mx-auto px-6 text-center">
        {/* Large Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs sm:text-sm font-medium mb-8 shadow-lg shadow-indigo-500/10"
        >
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin-slow" />
          <span>Agentic AI Powered</span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-heading font-extrabold text-4xl sm:text-6xl md:text-7xl tracking-tight text-white leading-[1.1] max-w-4xl mx-auto"
        >
          Supercharge Your Agile Sprints with{' '}
          <span className="text-gradient block sm:inline mt-1 sm:mt-0">
            Agentic AI
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-normal"
        >
          SprintFlow AI transforms Agile project management using autonomous AI agents that automate sprint planning, backlog refinement, task orchestration, risk analysis, QA, meeting summaries, and project insights.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5"
        >
          <Link href="/register" className="w-full sm:w-auto">
            <Button
              size="lg"
              variant="gradient"
              className="w-full sm:w-auto text-white font-medium text-base px-8 py-6 rounded-xl shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] transition-all duration-300 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>

          <Link href="#agents" className="w-full sm:w-auto">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto glass-panel border-white/10 hover:border-white/20 text-slate-200 hover:text-white font-medium text-base px-8 py-6 rounded-xl hover:bg-white/[0.04] transition-all duration-300 group"
            >
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center mr-2.5 text-cyan-400 group-hover:scale-110 transition-transform">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <span>Explore AI Agents</span>
            </Button>
          </Link>
        </motion.div>

        {/* Highlights Row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-12 pt-8 border-t border-white/[0.06] flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs sm:text-sm text-slate-400"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>No Credit Card Required</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Setup in 2 Minutes</span>
          </div>
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-purple-400" />
            <span>6 Autonomous AI Agents</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
