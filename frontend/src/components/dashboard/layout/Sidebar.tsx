'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Layers,
  Bot,
  BarChart3,
  Settings,
  Users,
  ShieldCheck,
  Zap,
  FileCode,
  Bug,
  FileText,
  Calendar,
  AlertTriangle,
  TrendingUp,
  Clock,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Role permissions mapping
  const getNavItems = () => {
    let savedRole = '';
    if (typeof window !== 'undefined') {
      try {
        const u = localStorage.getItem('sprintflow_user');
        if (u) savedRole = JSON.parse(u).role || '';
      } catch {}
    }

    if (pathname.includes('/admin') || (!pathname.includes('/dashboard/') && savedRole === 'admin') || (pathname.startsWith('/dashboard/') && !pathname.match(/\/dashboard\/(project-manager|product-owner|scrum-master|team-lead|developer|qa|client)/) && savedRole === 'admin')) {
      return [
        { label: 'Admin Overview', href: '/dashboard/admin', icon: LayoutDashboard },
        { label: 'Risk Analysis', href: '/dashboard/admin#risk-analysis', icon: AlertTriangle },
        { label: 'User Management', href: '/dashboard/admin', icon: Users },
        { label: 'Workspaces', href: '/dashboard/admin', icon: FolderKanban },
        { label: 'Subscriptions', href: '/pricing', icon: Sparkles },
        { label: 'AI Usage & Logs', href: '/dashboard/ai-agents', icon: Bot },
        { label: 'Audit Logs', href: '/dashboard/admin', icon: ShieldCheck },
        { label: 'Settings', href: '/dashboard/admin', icon: Settings },
      ];
    }
    if (pathname.includes('/project-manager') || savedRole === 'project-manager') {
      return [
        { label: 'PM Overview', href: '/dashboard/project-manager', icon: LayoutDashboard },
        { label: 'Projects & Health', href: '/dashboard/project-manager', icon: FolderKanban },
        { label: 'Roadmap Timeline', href: '/dashboard/project-manager', icon: Layers },
        { label: 'Risk Center', href: '/dashboard/project-manager', icon: AlertTriangle },
        { label: 'AI Agent Mesh', href: '/dashboard/ai-agents', icon: Bot },
        { label: 'Portfolio Analytics', href: '/dashboard/project-manager', icon: BarChart3 },
      ];
    }
    if (pathname.includes('/product-owner') || savedRole === 'product-owner') {
      return [
        { label: 'PO Overview', href: '/dashboard/product-owner', icon: LayoutDashboard },
        { label: 'Product Backlog', href: '/dashboard/product-owner', icon: ListTodo },
        { label: 'Epics & Stories', href: '/dashboard/product-owner', icon: Layers },
        { label: 'AI Product Owner', href: '/dashboard/ai-agents', icon: Bot },
        { label: 'Release Planning', href: '/dashboard/product-owner', icon: Calendar },
      ];
    }
    if (pathname.includes('/scrum-master') || savedRole === 'scrum-master') {
      return [
        { label: 'Scrum Overview', href: '/dashboard/scrum-master', icon: LayoutDashboard },
        { label: 'Sprint Board', href: '/dashboard/scrum-master', icon: FolderKanban },
        { label: 'Sprint Planning', href: '/dashboard/scrum-master', icon: Calendar },
        { label: 'Velocity & Burndown', href: '/dashboard/scrum-master', icon: TrendingUp },
        { label: 'AI Scrum Master', href: '/dashboard/ai-agents', icon: Bot },
        { label: 'Retrospective', href: '/dashboard/scrum-master', icon: Zap },
      ];
    }
    if (pathname.includes('/team-lead') || savedRole === 'team-lead') {
      return [
        { label: 'Lead Overview', href: '/dashboard/team-lead', icon: LayoutDashboard },
        { label: 'Team Capacity', href: '/dashboard/team-lead', icon: Users },
        { label: 'Task Assignments', href: '/dashboard/team-lead', icon: ListTodo },
        { label: 'Performance', href: '/dashboard/team-lead', icon: BarChart3 },
        { label: 'AI Orchestration', href: '/dashboard/ai-agents', icon: Bot },
      ];
    }
    if (pathname.includes('/developer') || savedRole === 'developer') {
      return [
        { label: 'Dev Overview', href: '/dashboard/developer', icon: LayoutDashboard },
        { label: 'My Sprint Board', href: '/dashboard/developer', icon: FolderKanban },
        { label: 'Task Backlog', href: '/dashboard/developer', icon: ListTodo },
        { label: 'Code Reviews', href: '/dashboard/developer', icon: FileCode },
        { label: 'AI Coding Agent', href: '/dashboard/ai-agents', icon: Bot },
        { label: 'Time Tracking', href: '/dashboard/developer', icon: Clock },
      ];
    }
    if (pathname.includes('/qa') || savedRole === 'qa') {
      return [
        { label: 'QA Overview', href: '/dashboard/qa', icon: LayoutDashboard },
        { label: 'Test Scenarios', href: '/dashboard/qa', icon: ShieldCheck },
        { label: 'Bug Tracker', href: '/dashboard/qa', icon: Bug },
        { label: 'AI QA Agent', href: '/dashboard/ai-agents', icon: Bot },
        { label: 'Coverage Reports', href: '/dashboard/qa', icon: BarChart3 },
      ];
    }
    if (pathname.includes('/client') || savedRole === 'client') {
      return [
        { label: 'Client Overview', href: '/dashboard/client', icon: LayoutDashboard },
        { label: 'Project Progress', href: '/dashboard/client', icon: FolderKanban },
        { label: 'Milestones', href: '/dashboard/client', icon: Calendar },
        { label: 'Deliverables & Docs', href: '/dashboard/client', icon: FileText },
        { label: 'Support & Tickets', href: '/dashboard/client', icon: HelpCircle },
      ];
    }

    // Default Items
    return [
      { label: 'Dashboard Home', href: '/dashboard', icon: LayoutDashboard },
      { label: 'All AI Agents', href: '/dashboard/ai-agents', icon: Bot },
      { label: 'Pricing & Plans', href: '/pricing', icon: Sparkles },
    ];
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0B0F19] border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Logo Header */}
          <div className="h-16 flex items-center px-6 border-b border-white/10">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-[1.5px] shadow-lg shadow-indigo-500/25">
                <div className="w-full h-full bg-white/95 rounded-[9px] flex items-center justify-center p-1 overflow-hidden">
                  <Image
                    src="/logo.png"
                    alt="SprintFlow AI Logo"
                    width={28}
                    height={28}
                    className="object-contain"
                  />
                </div>
              </div>
              <span className="font-heading font-bold text-lg text-white tracking-tight">
                SprintFlow <span className="text-gradient">AI</span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
            <span className="px-3 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Menu Navigation
            </span>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20 text-white border border-indigo-500/30 shadow-md shadow-indigo-950/50'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-4 border-t border-white/[0.06] mt-4">
              <span className="px-3 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Quick Shortcuts
              </span>
              <Link
                href="/dashboard/ai-agents"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/[0.04] transition-all"
              >
                <Bot className="w-4 h-4 text-cyan-400" />
                <span>AI Agents Hub</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Sidebar Footer Badge */}
        <div className="p-4 border-t border-white/10">
          <div className="p-3 rounded-2xl glass-panel border border-indigo-500/20 bg-indigo-950/20 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-white">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>SprintFlow Pro</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">6 Agents Orchestrating</p>
          </div>
        </div>
      </aside>
    </>
  );
}
