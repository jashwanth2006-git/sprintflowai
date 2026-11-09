'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Users, 
  GitPullRequest, 
  Layers, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  BarChart3,
  Cpu,
  Edit2,
  FolderKanban,
  Check
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

interface SquadMember {
  name: string;
  role: string;
  module: string;
  points: number;
  maxPoints: number;
  utilization: number;
  avatar: string;
}

const INITIAL_MEMBERS: SquadMember[] = [
  { name: 'Devon Miles', role: 'Senior Frontend Developer', module: 'Auth & Onboarding UI', points: 13, maxPoints: 15, utilization: 87, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
  { name: 'Elena Rostova', role: 'QA Automation Lead', module: 'E2E Cypress & Vitest Suite', points: 11, maxPoints: 14, utilization: 78, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
  { name: 'Marcus Brody', role: 'Backend Node Architect', module: 'GraphQL Resolvers & DB Migrations', points: 15, maxPoints: 15, utilization: 100, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
  { name: 'Aria Chen', role: 'Fullstack Engineer', module: 'Real-time WebSocket & Presence', points: 10, maxPoints: 12, utilization: 83, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100' },
];

const ROLES_LIST = [
  'Senior Frontend Developer',
  'Backend Node Architect',
  'Fullstack Engineer',
  'QA Automation Lead',
  'DevOps Specialist',
  'UI/UX Component Designer',
];

// 1. TEAM LEAD WORKLOAD VIEW
export function TeamLeadWorkloadView() {
  const { showToast } = useToast();
  const [members, setMembers] = React.useState<SquadMember[]>(INITIAL_MEMBERS);
  const [assignedProject, setAssignedProject] = React.useState('Mobile App Refactor (iOS & Android)');
  const [editingMember, setEditingMember] = React.useState<SquadMember | null>(null);
  const [selectedRole, setSelectedRole] = React.useState('');
  const [selectedModule, setSelectedModule] = React.useState('');
  const [points, setPoints] = React.useState(10);

  React.useEffect(() => {
    try {
      const mgrAllocations = localStorage.getItem('sprintflow_manager_team_allocations');
      if (mgrAllocations) {
        const parsed = JSON.parse(mgrAllocations);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const team = parsed.find((t: any) => t.id === 'team-alpha') || parsed[0];
          if (team?.assignedProject) setAssignedProject(team.assignedProject);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const openModal = (m: SquadMember) => {
    setEditingMember(m);
    setSelectedRole(m.role);
    setSelectedModule(m.module);
    setPoints(m.points);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    const updated = members.map((m) => {
      if (m.name === editingMember.name) {
        const newUtil = Math.round((points / m.maxPoints) * 100);
        return {
          ...m,
          role: selectedRole,
          module: selectedModule,
          points: points,
          utilization: newUtil,
        };
      }
      return m;
    });

    setMembers(updated);
    const savedName = editingMember.name;
    setEditingMember(null);

    showToast({
      title: 'Role Allocation Saved',
      description: `Updated ${savedName}'s role to "${selectedRole}".`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Engineering Workload & Member Role Allocation"
        description="Monitor engineer point loads, detect overloaded developers, and allocate sprint roles."
        badge={
          <Badge variant="cyan" size="sm" className="font-mono">
            {members.length} Squad Engineers Active
          </Badge>
        }
      />

      {/* Assigned Project info banner */}
      <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FolderKanban className="w-5 h-5 text-indigo-400 shrink-0" />
          <div>
            <span className="text-xs text-indigo-300 font-mono uppercase">Assigned Project by Manager</span>
            <div className="text-sm font-bold text-white">{assignedProject}</div>
          </div>
        </div>
        <Link href="/dashboard/team-lead">
          <Button size="sm" variant="gradient" className="text-xs text-white">
            Open Team Leader Hub
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {members.map((m) => (
          <GlassCard key={m.name} className="p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={m.avatar} alt={m.name} className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                <div>
                  <h4 className="text-sm font-bold text-white">{m.name}</h4>
                  <span className="text-xs text-blue-400 font-medium">{m.role}</span>
                </div>
              </div>
              <Badge variant={m.utilization > 85 ? 'destructive' : 'emerald'} size="sm">
                {m.utilization}% Capacity
              </Badge>
            </div>

            <div className="text-xs text-slate-300 flex items-center gap-1.5 font-mono">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Module: {m.module}</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Committed Points</span>
                <span className="text-white font-bold">{m.points} / {m.maxPoints} pts</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${m.utilization > 85 ? 'bg-amber-400' : 'bg-cyan-500'}`}
                  style={{ width: `${m.utilization}%` }}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => openModal(m)}
                className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800 gap-1.5"
              >
                <Edit2 className="w-3 h-3" />
                <span>Assign Role / Module</span>
              </Button>
            </div>
          </GlassCard>
        ))}
      </div>

      <Modal
        isOpen={!!editingMember}
        onClose={() => setEditingMember(null)}
        title={`Assign Role & Module: ${editingMember?.name}`}
        description="Update role responsibility and points capacity."
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Select Role</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              {ROLES_LIST.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Feature Module</label>
            <input
              type="text"
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Committed Points</label>
            <input
              type="number"
              min={1}
              max={25}
              value={points}
              onChange={(e) => setPoints(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditingMember(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm">
              Save Allocation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// 2. TEAM LEAD ARCHITECTURE VIEW
export function TeamLeadArchitectureView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="System Architecture & Code Health"
        description="High-level architectural standards, schema migrations, and code quality mesh."
        badge={
          <Badge variant="purple" size="sm" className="font-mono">
            Clean Architecture
          </Badge>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <GlassCard className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">Database Schemas</span>
          <div className="text-2xl font-bold text-white">7 Migrations</div>
          <span className="text-xs text-emerald-400">100% RLS Covered</span>
        </GlassCard>

        <GlassCard className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">AI PR Review Score</span>
          <div className="text-2xl font-bold text-cyan-400">9.4 / 10</div>
          <span className="text-xs text-slate-400">Quality score average</span>
        </GlassCard>

        <GlassCard className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">Security Gate</span>
          <div className="text-2xl font-bold text-emerald-400">Passed</div>
          <span className="text-xs text-slate-400">Zero CVE vulnerabilities</span>
        </GlassCard>
      </div>
    </div>
  );
}
