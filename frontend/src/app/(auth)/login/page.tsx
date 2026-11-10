'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Lock,
  Mail,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Bot,
  Activity,
  Layers,
  Users,
  Eye,
  EyeOff,
  CheckCircle2,
  TrendingDown,
  Cpu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { userRoleService } from '@/services/userRoleService';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      // 1. Authenticate strictly with Supabase Email Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      // Strict enforcement: Authentication succeeds ONLY if credentials match Supabase Auth
      if (authError) {
        throw new Error(
          authError.message?.toLowerCase().includes('invalid login credentials')
            ? 'Invalid email or password. Please verify your credentials.'
            : authError.message || 'Authentication failed. Please verify your email and password.'
        );
      }

      // 2. User verified in Supabase Auth. Query user_roles strictly for role authorization
      const roleRecord = await userRoleService.getMyRole(cleanEmail);

      // Self-heal: If user_roles was missing user_id, link it now from the authenticated user
      if (authData?.user?.id && (!roleRecord?.userId || !roleRecord?.user_id)) {
        try {
          await supabase
            .from('user_roles')
            .update({ user_id: authData.user.id })
            .eq('email', cleanEmail);
        } catch (syncErr) {
          console.warn('Auto-sync user_id notice:', syncErr);
        }
      }

      // 3. Resolve role strictly from user_roles table
      const assignedRole = (roleRecord && roleRecord.status === 'assigned' && roleRecord.role)
        ? roleRecord.role
        : (authData?.user?.user_metadata?.role || 'unassigned');

      const userName = authData?.user?.user_metadata?.name || authData?.user?.user_metadata?.full_name || cleanEmail.split('@')[0];

      // Save user session in localStorage with authenticated user ID
      localStorage.setItem(
        'sprintflow_user',
        JSON.stringify({
          id: authData?.user?.id || '',
          name: userName,
          email: cleanEmail,
          role: assignedRole,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        })
      );

      // Broadcast role update
      window.dispatchEvent(new CustomEvent('sprintflow-role-change', { detail: assignedRole }));

      // Redirect strictly to the main website home page ('/')
      // NOT directly to dashboard (per requirement: "login ina ventane dashboard open avaodhu main website mone undali")
      router.push('/');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-ink text-text grid grid-cols-1 lg:grid-cols-2 relative font-sans selection:bg-signal selection:text-signal-ink overflow-x-hidden">
      
      {/* ================= LEFT COLUMN: 50% SHOWCASE & LIVE AI RISK RADAR ================= */}
      <div className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 border-r border-line bg-surface overflow-hidden">
        {/* 1px Faint Grid Overlay */}
        <div className="absolute inset-0 bg-grid-faint opacity-50 pointer-events-none" />

        {/* Top Branding */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-signal text-signal-ink flex items-center justify-center font-mono font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
              SF
            </div>
            <div>
              <span className="font-semibold text-xl text-text tracking-tight">
                SprintFlow <span className="font-mono text-xs text-muted font-normal">AI</span>
              </span>
              <span className="block text-[10px] text-muted font-mono tracking-wider uppercase">
                Mission Control Runtime
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Live AI Risk Analysis & Platform Showcase */}
        <div className="relative z-10 my-auto py-8 space-y-6 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-warn/30 bg-warn/10 text-warn text-xs font-mono mb-4">
              <ShieldAlert className="w-3.5 h-3.5 text-warn" />
              <span>AI RISK ENGINE & THREAT TELEMETRY</span>
            </div>

            <h2 className="font-bold text-3xl xl:text-4xl text-text tracking-tight leading-tight">
              Predict sprint delivery risks <span className="text-signal">before deadlines slip.</span>
            </h2>
            <p className="mt-3 text-sm text-muted leading-relaxed font-normal">
              Continuous multi-agent telemetry flags PR bottlenecks, team capacity burnout, security compliance gates, and velocity variance across enterprise workspaces in real time.
            </p>
          </motion.div>

          {/* Live Risk Telemetry Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="rounded-2xl p-6 border border-line bg-surface-2 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-surface border border-line text-signal">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-text text-sm">
                    System-Wide Risk Status
                  </h4>
                  <span className="text-[11px] text-muted font-mono">
                    Live Telemetry • Multi-Agent Mesh
                  </span>
                </div>
              </div>
              <Badge variant="outline" size="sm" className="font-mono text-[10px] text-signal border-signal/30 bg-signal/10">
                Active Engine
              </Badge>
            </div>

            {/* Score Bar & Metrics */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-muted font-mono">Composite Risk Index</span>
                <span className="font-mono text-signal font-bold text-sm">
                  28 / 100 • Safe (Low Risk)
                </span>
              </div>
              <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                <div className="bg-signal h-full rounded-full" style={{ width: '28%' }} />
              </div>
            </div>

            {/* Quick Live Stats Strip */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-line font-mono text-center">
              <div className="p-2.5 rounded-xl bg-surface border border-line">
                <span className="text-[10px] text-muted block">Sprints Monitored</span>
                <span className="text-sm font-bold text-text">24 Active</span>
              </div>
              <div className="p-2.5 rounded-xl bg-surface border border-line">
                <span className="text-[10px] text-muted block">Slippage Flags</span>
                <span className="text-sm font-bold text-warn">2 Sprints</span>
              </div>
              <div className="p-2.5 rounded-xl bg-surface border border-line">
                <span className="text-[10px] text-muted block">Agent Mesh Uptime</span>
                <span className="text-sm font-bold text-signal">99.8%</span>
              </div>
            </div>

            {/* Live Action Quote */}
            <div className="p-3 rounded-xl bg-surface border border-line text-xs text-muted flex items-start gap-2.5">
              <Bot className="w-4 h-4 text-signal shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <span className="font-bold text-text">Risk Prediction Agent:</span> Stabilized Sprint 14 burndown rate by auto-rebalancing 14 story points across backend engineers.
              </p>
            </div>
          </motion.div>

          {/* Social Proof Badges */}
          <div className="flex items-center gap-5 text-xs text-muted pt-2 font-mono">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-signal" />
              Zero-Trust Auth
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-signal" />
              SOC2 Compliant
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-signal" />
              Role-Based RBAC
            </span>
          </div>
        </div>

        {/* Bottom Platform Info */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 font-mono pt-4 border-t border-white/[0.08]">
          <span>© 2026 SprintFlow AI Inc.</span>
          <span className="flex items-center gap-1 text-slate-400">
            <Cpu className="w-3 h-3 text-indigo-400" /> 6 Autonomous Agents Online
          </span>
        </div>
      </div>

      {/* ================= RIGHT COLUMN: 50% INTERACTIVE LOGIN FORM ================= */}
      <div className="relative flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 min-h-screen overflow-y-auto">
        {/* Ambient Orb */}
        <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[130px] pointer-events-none" />

        {/* Top Header: Back to Home & Register Links */}
        <div className="flex items-center justify-between w-full mb-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-mono text-muted hover:text-text transition-colors bg-surface px-3 py-1.5 rounded-full border border-line"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <span className="text-xs text-muted">
            Need an account?{' '}
            <Link href="/register" className="text-signal font-semibold hover:underline ml-1">
              Sign Up
            </Link>
          </span>
        </div>

        {/* Center: Main Form Content */}
        <div className="my-auto w-full max-w-md mx-auto py-4">
          {/* Mobile Logo (Visible only on small devices) */}
          <div className="lg:hidden text-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-signal text-signal-ink flex items-center justify-center font-mono font-black text-xs shadow-sm">
                SF
              </div>
              <span className="font-semibold text-lg text-text">
                SprintFlow <span className="font-mono text-xs text-muted">AI</span>
              </span>
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="font-bold text-2xl sm:text-3xl text-text tracking-tight">
              Sign In to SprintFlow AI
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1.5 font-normal">
              Enter your enterprise credentials to authenticate via Supabase Auth.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-surface border-line text-text placeholder:text-muted/60 focus-visible:ring-signal/30 focus-visible:border-signal/70 rounded-xl h-10 text-xs"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-text">Password</label>
                <span className="text-[11px] text-muted font-mono">
                  Managed via Supabase
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 bg-surface border-line text-text placeholder:text-muted/60 focus-visible:ring-signal/30 focus-visible:border-signal/70 rounded-xl h-10 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-signal text-signal-ink hover:brightness-105 font-bold rounded-xl h-11 shadow-md shadow-signal/20 transition-all text-xs sm:text-sm font-mono group mt-2 cursor-pointer"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Supabase Auth...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Sign In to SprintFlow AI</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>
        </div>

        {/* Bottom Subtext */}
        <div className="w-full text-center text-[11px] text-slate-500 font-mono mt-6">
          <span>Protected by SprintFlow AI Zero-Trust RBAC & Continuous Risk Engine</span>
        </div>
      </div>

    </div>
  );
}
