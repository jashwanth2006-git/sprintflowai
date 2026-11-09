'use client';

import * as React from 'react';
import { Bell, Bot, CheckCircle2, AlertTriangle, ShieldCheck, Check, Sparkles, Filter } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';

interface NotificationRecord {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: 'agent' | 'risk' | 'qa' | 'meeting';
  read: boolean;
}

export default function NotificationsPage() {
  const { showToast } = useToast();
  const [filter, setFilter] = React.useState<'all' | 'unread' | 'agent'>('all');
  const [notifications, setNotifications] = React.useState<NotificationRecord[]>([
    {
      id: 'notif-1',
      title: 'Product Owner Agent Refined Backlog',
      desc: '12 high-priority user stories generated with Gherkin acceptance criteria for Sprint 15.',
      time: '2 mins ago',
      type: 'agent',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'QA Agent Generated Automated Playwright Suite',
      desc: 'Passed 98.4% regression coverage for Supabase Auth JWT rotation.',
      time: '15 mins ago',
      type: 'qa',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'Risk Agent Flagged Potential Blocker in PR #204',
      desc: 'PR #204 has been waiting for review for more than 48 hours. Velocity slippage likelihood: 18%.',
      time: '1 hour ago',
      type: 'risk',
      read: false,
    },
    {
      id: 'notif-4',
      title: 'Scrum Master Daily Standup Audio Digest Ready',
      desc: 'Transcribed 14-minute morning engineering sync. Extracted 2 action items.',
      time: '3 hours ago',
      type: 'meeting',
      read: true,
    },
    {
      id: 'notif-5',
      title: 'Knowledge Agent Indexed 4 New API Endpoints',
      desc: 'Vectorized FastAPI schema routes into LangGraph context index.',
      time: '5 hours ago',
      type: 'agent',
      read: true,
    },
  ]);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast({
      title: 'Notifications Marked as Read',
      description: 'All agent and sprint alerts have been acknowledged.',
      variant: 'success',
    });
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'agent') return n.type === 'agent';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Center"
        description="Real-time multi-agent activity alerts, sprint risk warnings, and autonomous orchestration logs."
        badge={
          unreadCount > 0 ? (
            <Badge variant="amber" size="sm">
              {unreadCount} Unread Alerts
            </Badge>
          ) : (
            <Badge variant="emerald" size="sm">
              All Caught Up ✓
            </Badge>
          )
        }
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="gap-2">
              <Check className="w-4 h-4" />
              <span>Mark all read</span>
            </Button>
          ) : undefined
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        {(['all', 'unread', 'agent'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
              filter === tab
                ? 'bg-indigo-600/20 text-white border border-indigo-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab === 'all' ? 'All Alerts' : tab === 'unread' ? `Unread (${unreadCount})` : 'AI Agents Only'}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifs.map((n) => (
          <GlassCard
            key={n.id}
            hoverEffect
            className={`p-5 flex items-start gap-4 transition-all ${
              !n.read ? 'border-indigo-500/40 bg-indigo-950/20' : 'border-white/10'
            }`}
          >
            <div
              className={`p-2.5 rounded-2xl border shrink-0 mt-0.5 ${
                n.type === 'agent'
                  ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30'
                  : n.type === 'risk'
                  ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
                  : n.type === 'qa'
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                  : 'text-purple-400 bg-purple-500/10 border-purple-500/30'
              }`}
            >
              {n.type === 'agent' ? (
                <Bot className="w-5 h-5" />
              ) : n.type === 'risk' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : n.type === 'qa' ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading font-bold text-sm text-white">
                  {n.title}
                </h4>
                <span className="text-[11px] text-slate-500 font-mono shrink-0">
                  {n.time}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed font-normal">
                {n.desc}
              </p>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
