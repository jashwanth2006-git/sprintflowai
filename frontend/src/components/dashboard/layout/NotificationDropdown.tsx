'use client';

import { useState } from 'react';
import { Bell, Bot, CheckCircle2, AlertTriangle, Sparkles, ShieldCheck } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function NotificationDropdown() {
  const [unreadCount, setUnreadCount] = useState(3);

  const notifications = [
    {
      id: 1,
      title: 'Product Owner Agent Refined Backlog',
      desc: '12 high-priority user stories generated for Sprint 15.',
      time: '2m ago',
      icon: Bot,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    },
    {
      id: 2,
      title: 'QA Agent Generated Test Scenarios',
      desc: 'Passed 98.4% regression coverage for Auth service.',
      time: '15m ago',
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    },
    {
      id: 3,
      title: 'Risk Agent Flagged Potential Blocker',
      desc: 'GitHub PR #204 has pending security review.',
      time: '1h ago',
      icon: AlertTriangle,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    },
    {
      id: 4,
      title: 'Scrum Master Daily Standup Summary Ready',
      desc: 'Audio & Slack summaries synced to channel #agile-team.',
      time: '3h ago',
      icon: ShieldCheck,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative p-2 rounded-full glass-panel border border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08] transition-all focus:outline-none">
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 sm:w-96 glass-panel border-white/10 bg-[#0B0F19]/95 backdrop-blur-2xl text-slate-200 p-0 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="font-heading font-bold text-sm text-white">AI Agent Notifications</span>
          </div>
          <button
            onClick={() => setUnreadCount(0)}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Mark all read
          </button>
        </div>

        <div className="divide-y divide-white/[0.06] max-h-80 overflow-y-auto">
          {notifications.map((n) => {
            const Icon = n.icon;
            return (
              <DropdownMenuItem
                key={n.id}
                className="p-3.5 flex items-start gap-3 cursor-pointer hover:bg-white/[0.04] focus:bg-white/[0.04]"
              >
                <div className={`p-2 rounded-xl border ${n.color} shrink-0 mt-0.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-white leading-tight">{n.title}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">{n.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{n.desc}</p>
                </div>
              </DropdownMenuItem>
            );
          })}
        </div>

        <div className="p-3 border-t border-white/10 text-center">
          <a href="#" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            View All AI Notifications →
          </a>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
