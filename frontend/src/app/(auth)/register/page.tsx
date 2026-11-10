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
    <div className="min-h-screen bg-ink text-text flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans selection:bg-signal selection:text-signal-ink">
      
      {/* 1px Faint Grid Overlay */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-grid-faint opacity-60" />

      {/* Back to Home Button */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-xs font-mono text-muted hover:text-text transition-colors bg-surface px-3 py-1.5 rounded-full border border-line"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Home</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg"
      >
        <div className="p-8 sm:p-10 border border-line bg-surface rounded-2xl text-center space-y-6 shadow-2xl">
          
          <div className="w-14 h-14 rounded-xl bg-surface-2 border border-line flex items-center justify-center text-signal mx-auto">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs text-signal uppercase tracking-wider block">
              ● ADMIN-MANAGED PROVISIONING
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
              Registration Restricted
            </h1>
            <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-md mx-auto">
              SprintFlow AI is an enterprise agile workspace. User accounts and role credentials are exclusively provisioned by your Workspace Administrator.
            </p>
          </div>

          <div className="bg-surface-2 border border-line rounded-xl p-4 text-left space-y-2.5 text-xs text-muted font-mono">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-signal shrink-0 mt-0.5" />
              <span className="text-text/80">Only administrators can create user credentials with designated roles.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-signal shrink-0 mt-0.5" />
              <span className="text-text/80">Roles (Developer, QA, Scrum Master, PO, Team Lead, PM) are strictly isolated.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-signal shrink-0 mt-0.5" />
              <span className="text-text/80">Once provisioned by your admin, sign in with your email and password.</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/login" className="w-full sm:w-auto">
              <Button size="sm" className="w-full sm:w-auto gap-2 font-mono text-xs">
                <span>Go to Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="outline" size="sm" className="w-full sm:w-auto font-mono text-xs">
                <span>Learn More</span>
              </Button>
            </Link>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
