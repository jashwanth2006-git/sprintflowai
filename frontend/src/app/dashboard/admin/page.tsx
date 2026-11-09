'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Users,
  Cpu,
  CreditCard,
  DollarSign,
  Bot,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  AlertTriangle,
  Sparkles,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RiskAnalysisModule } from '@/components/dashboard/admin/RiskAnalysisModule';
import { userRoleService } from '@/services/userRoleService';
import { UserRoleRecord } from '@/types';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = React.useState<'all' | 'risk' | 'users'>('all');
  const [userRecords, setUserRecords] = React.useState<UserRoleRecord[]>([]);
  const [loadingUsers, setLoadingUsers] = React.useState(true);

  React.useEffect(() => {
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const list = await userRoleService.getAllRoles();
        setUserRecords(list || []);
      } catch {
        setUserRecords([]);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const stats = [
    { label: 'Total Platform Users', value: String(userRecords.length || 1), change: 'Verified', icon: Users, color: 'text-indigo-400' },
    { label: 'Cloud Compute Nodes', value: '4 Services', change: '100% Up', icon: Cpu, color: 'text-cyan-400' },
    { label: 'Active Subscriptions', value: 'Active', change: 'Multi-Tenant', icon: CreditCard, color: 'text-emerald-400' },
    { label: 'AI Agent Mesh Status', value: '6 Ready', change: 'LangGraph', icon: Bot, color: 'text-rose-400' },
    { label: 'System Health Index', value: '100%', change: 'Supabase RLS', icon: ShieldCheck, color: 'text-amber-400' },
  ];


  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/30 px-3 py-1 text-xs">
              ADMIN SYSTEM CONTROL
            </Badge>
            <Badge variant="cyan" size="sm" className="font-mono">
              Role: Platform Administrator
            </Badge>
          </div>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            Administrator Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Platform infrastructure telemetry, multi-tenant workspace governance, real-time AI risk analysis radar, and cloud server health.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/dashboard/admin/ai-monitoring">
            <Button
              size="sm"
              variant="gradient"
              className="text-white rounded-xl text-xs gap-2 shadow-lg shadow-cyan-950"
            >
              <Activity className="w-3.5 h-3.5 text-cyan-300" />
              <span>AI Monitoring Center</span>
            </Button>
          </Link>

          <Button
            size="sm"
            onClick={() => {
              setActiveTab('risk');
              const el = document.getElementById('risk-analysis');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-rose-600/90 hover:bg-rose-500 text-white rounded-xl text-xs gap-2 shadow-lg shadow-rose-950"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Risk Center</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setActiveTab('users')}
            className="border-white/10 text-slate-200 hover:bg-white/[0.06] rounded-xl text-xs gap-2"
          >
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <span>Manage Users</span>
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as 'all' | 'risk' | 'users')} variant="pill">
        <TabsList>
          <TabsTrigger value="all" icon={SlidersHorizontal}>
            All-In-One Executive View
          </TabsTrigger>
          <TabsTrigger
            value="risk"
            icon={ShieldAlert}
            badge={
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500/30 text-rose-300 font-mono text-[10px]">
                Active Engine
              </span>
            }
          >
            AI Risk Analysis & Threat Center
          </TabsTrigger>
          <TabsTrigger value="users" icon={Users}>
            User Governance & Workspaces
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Metrics Grid (Shown in All or Users view) */}
      {(activeTab === 'all' || activeTab === 'users') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden group hover:border-white/20 transition-colors"
              >
                <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider">{s.label}</span>
                  <div className={`p-2 rounded-xl bg-slate-900 border border-white/10 ${s.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="font-heading font-extrabold text-3xl text-white tracking-tight">
                    {s.value}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-0.5">
                    {s.change} <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Risk Analysis Module (Prominently rendered in All or Risk view) */}
      {(activeTab === 'all' || activeTab === 'risk') && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <RiskAnalysisModule />
        </motion.div>
      )}

      {/* Recent User Management Table (Rendered in All or Users view) */}
      {(activeTab === 'all' || activeTab === 'users') && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-panel rounded-3xl p-6 border border-white/10 shadow-2xl"
          id="users"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-white">
                  Recent Registered Organizations & Platform Users
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time role permissions, enterprise tenant isolation, and subscription audit
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Live Directory • {userRecords.length} Registered
            </span>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px] tracking-wider">
                  <th className="pb-3.5">User</th>
                  <th className="pb-3.5">Email</th>
                  <th className="pb-3.5">Assigned Role</th>
                  <th className="pb-3.5">Department</th>
                  <th className="pb-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {userRecords.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 font-bold text-white">{u.email.split('@')[0]}</td>
                    <td className="py-3.5 text-slate-300 font-mono">{u.email}</td>
                    <td className="py-3.5 text-slate-300">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                        {u.role || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-400">{u.department || 'Engineering'}</td>
                    <td className="py-3.5 text-right">
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-mono text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </motion.div>
      )}
    </div>
  );
}
