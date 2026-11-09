'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ShieldAlert, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* Background Aurora Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-blue-600/30 via-indigo-600/30 to-purple-600/30 rounded-full blur-[130px] opacity-70 animate-pulse-glow" />
        <div className="absolute bottom-[-10%] right-[10%] w-[350px] h-[350px] bg-purple-500/15 rounded-full blur-[100px]" />
      </div>

      {/* Back to Home Button */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors glass-panel px-3.5 py-2 rounded-full border border-white/10"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg"
      >
        <GlassCard className="p-8 sm:p-10 border-indigo-500/30 bg-slate-950/80 backdrop-blur-2xl text-center space-y-6 shadow-2xl">
          
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <Badge variant="cyan" size="sm" className="font-mono text-xs px-3 py-1 uppercase">
              ADMIN-MANAGED PROVISIONING
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading tracking-tight">
              Account Registration Restricted
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
              SprintFlow AI is an enterprise workspace platform. User accounts and role assignments are exclusively provisioned by your Workspace Administrator.
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-left space-y-2.5 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Only administrators can create user credentials with designated roles.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Roles (Developer, QA, Scrum Master, PO, Team Lead, PM, Client) are strictly isolated.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <span>Once created by your admin, sign in with your assigned email and password.</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/login" className="w-full sm:w-auto">
              <Button variant="gradient" size="sm" className="w-full sm:w-auto gap-2">
                <span>Go to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="outline" size="sm" className="w-full sm:w-auto border-slate-700 text-slate-300 hover:text-white">
                <span>Learn More</span>
              </Button>
            </Link>
          </div>

        </GlassCard>
      </motion.div>
    </div>
  );
}
