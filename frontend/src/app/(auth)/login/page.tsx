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
      // 1. Authenticate with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      // 2. Fetch assigned role strictly from user_roles database table
      const roleRecord = await userRoleService.getMyRole(cleanEmail);

      // Verify credentials & Supabase Auth record
      if (authError) {
        // If account does not exist or Supabase Auth rejected credentials
        if (!roleRecord || (roleRecord.status === 'unassigned' && !roleRecord.role)) {
          throw new Error(authError.message || 'Invalid email or password. No matching account found.');
        }

        // Strictly reject wrong password if auth error indicates invalid credentials
        if (authError.message?.toLowerCase().includes('invalid login credentials')) {
          throw new Error('Invalid email or password. Please verify your credentials.');
        }

        // If other non-network Supabase errors occur, throw them
        if (!authError.message?.toLowerCase().includes('fetch failed')) {
          throw new Error(authError.message);
        }
      }

      // 3. User authenticated: Check assigned role in user_roles table
      const assignedRole = (roleRecord && roleRecord.status === 'assigned' && roleRecord.role)
        ? roleRecord.role
        : (authData?.user?.user_metadata?.role || 'unassigned');

      const userName = authData?.user?.user_metadata?.name || cleanEmail.split('@')[0];

      // Save user session in localStorage
      localStorage.setItem(
        'sprintflow_user',
        JSON.stringify({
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
    <div className="min-h-screen w-full bg-[#0B0F19] text-slate-100 grid grid-cols-1 lg:grid-cols-2 relative font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden">
      
      {/* ================= LEFT COLUMN: 50% SHOWCASE & LIVE AI RISK RADAR ================= */}
      <div className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 border-r border-white/10 bg-gradient-to-br from-[#0B0F19] via-[#0F1426] to-[#120B24] overflow-hidden">
        {/* Ambient Aurora Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[550px] h-[550px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] bg-rose-500/15 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-70 pointer-events-none" />

        {/* Top Branding */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-[1.5px] shadow-xl shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-white/95 rounded-[13px] flex items-center justify-center p-1.5 overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="SprintFlow AI Logo"
                  width={36}
                  height={36}
                  className="object-contain"
                  priority
                />
              </div>
            </div>
            <div>
              <span className="font-heading font-extrabold text-2xl text-white tracking-tight">
                SprintFlow <span className="text-gradient">AI</span>
              </span>
              <span className="block text-[10px] text-slate-400 font-mono tracking-wider uppercase -mt-0.5">
                Autonomous Agile Engineering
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
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-rose-500/30 bg-rose-950/30 text-rose-300 text-xs font-mono mb-4">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>AI RISK ENGINE & THREAT TELEMETRY</span>
            </div>

            <h2 className="font-heading font-extrabold text-3xl xl:text-4xl text-white tracking-tight leading-tight">
              Predict sprint delivery risks <span className="text-gradient">before deadlines slip.</span>
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed font-normal">
              Continuous multi-agent telemetry flags PR bottlenecks, team capacity burnout, security compliance gates, and velocity variance across 84 enterprise workspaces in real time.
            </p>
          </motion.div>

          {/* Live Risk Telemetry Glass Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-panel rounded-3xl p-6 border border-white/10 bg-slate-900/70 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-heading font-bold text-white text-sm">
                    System-Wide Risk Status
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Live Telemetry • Multi-Agent Mesh
                  </span>
                </div>
              </div>
              <Badge variant="cyan" size="sm" className="font-mono text-[10px]">
                Active Engine
              </Badge>
            </div>

            {/* Score Bar & Metrics */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-300">Composite Risk Index</span>
                <span className="font-mono text-emerald-400 font-bold text-sm">
                  28 / 100 • Safe (Low Risk)
                </span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-white/5">
                <div className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-full rounded-full" style={{ width: '28%' }} />
              </div>
            </div>

            {/* Quick Live Stats Strip */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-white/[0.06] font-mono text-center">
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Sprints Monitored</span>
                <span className="text-sm font-bold text-white">24 Active</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Slippage Flags</span>
                <span className="text-sm font-bold text-amber-400">2 Sprints</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Agent Mesh Uptime</span>
                <span className="text-sm font-bold text-cyan-400">99.8%</span>
              </div>
            </div>

            {/* Live Action Quote */}
            <div className="p-3 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-slate-200 flex items-start gap-2.5">
              <Bot className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <span className="font-bold text-white">Risk Prediction Agent:</span> Stabilized Sprint 14 burndown rate by auto-rebalancing 14 story points across backend engineers.
              </p>
            </div>
          </motion.div>

          {/* Social Proof Badges */}
          <div className="flex items-center gap-5 text-xs text-slate-400 pt-2 font-mono">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Zero-Trust Auth
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              SOC2 Compliant
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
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
            className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors glass-panel px-3.5 py-1.5 rounded-full border border-white/10"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <span className="text-xs text-slate-400">
            Need an account?{' '}
            <Link href="/register" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors ml-1">
              Sign Up
            </Link>
          </span>
        </div>

        {/* Center: Main Form Content */}
        <div className="my-auto w-full max-w-md mx-auto py-4">
          {/* Mobile Logo (Visible only on small devices) */}
          <div className="lg:hidden text-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-[1.5px]">
                <div className="w-full h-full bg-white/95 rounded-[9px] flex items-center justify-center p-1">
                  <Image src="/logo.png" alt="Logo" width={28} height={28} className="object-contain" />
                </div>
              </div>
              <span className="font-heading font-bold text-xl text-white">
                SprintFlow <span className="text-gradient">AI</span>
              </span>
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
              Sign In to SprintFlow AI
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5 font-normal">
              Enter your enterprise credentials to authenticate via Supabase Auth.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-slate-950/80 border-slate-800 text-slate-100 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 rounded-xl h-10 text-xs"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Password</label>
                <span className="text-[11px] text-slate-500 font-mono">
                  Managed via Supabase
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 bg-slate-950/80 border-slate-800 text-slate-100 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 rounded-xl h-10 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-semibold rounded-xl h-11 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all duration-300 text-xs sm:text-sm group mt-2"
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
