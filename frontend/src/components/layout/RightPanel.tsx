'use client';

import * as React from 'react';
import { Bot, Sparkles, X, Send, Activity, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MOCK_AI_AGENTS } from '@/services/mockData';
import { cn } from '@/lib/utils';

export interface RightPanelProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export function RightPanel({ isOpen, onClose, className }: RightPanelProps) {
  const [prompt, setPrompt] = React.useState('');
  const [messages, setMessages] = React.useState<
    { role: 'user' | 'agent'; text: string; time: string; agent?: string }[]
  >([
    {
      role: 'agent',
      agent: 'Scrum Master Agent',
      text: 'Sprint 14 velocity is tracking at 92%. Would you like me to refine backlog stories or check PR review lag?',
      time: 'Just now',
    },
  ]);
  const [isSending, setIsSending] = React.useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isSending) return;

    const userMsg = prompt;
    setPrompt('');
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userMsg, time: 'Just now' },
    ]);
    setIsSending(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          agent: 'Product Owner Agent',
          text: `Analyzed request: "${userMsg}". Generated 2 user stories with Gherkin acceptance criteria and updated Sprint 14 backlog.`,
          time: 'Just now',
        },
      ]);
      setIsSending(false);
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <aside
      className={cn(
        'w-80 lg:w-88 xl:w-96 border-l border-white/10 bg-[#0B0F19]/95 backdrop-blur-2xl flex flex-col justify-between shrink-0 h-full fixed lg:sticky top-0 right-0 z-40 lg:z-10 shadow-2xl transition-all duration-300',
        className
      )}
    >
      {/* Header */}
      <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-0.5 shadow-md shadow-indigo-950">
            <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
              <Bot className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-white flex items-center gap-1.5">
              <span>Agentic Copilot</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">6 Agents Synchronized</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span className="sr-only">Close Copilot panel</span>
        </button>
      </div>

      {/* Body / Chat Stream & Mesh Status */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Agent Force Pulse Card */}
        <div className="glass-panel rounded-2xl p-3.5 border border-indigo-500/20 bg-indigo-950/20">
          <div className="flex items-center justify-between text-xs font-semibold text-white mb-2">
            <span className="flex items-center gap-1.5 text-indigo-300 font-mono text-[11px]">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>LIVE AGENT MESH</span>
            </span>
            <Badge variant="cyan" size="sm">
              All Operational
            </Badge>
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {MOCK_AI_AGENTS.slice(0, 3).map((agent) => (
              <div
                key={agent.id}
                className="bg-slate-900/80 rounded-lg p-2 border border-white/5 text-center"
              >
                <div className="text-[10px] font-bold text-white truncate">
                  {agent.name.split(' ')[0]}
                </div>
                <div className="text-[9px] text-emerald-400 font-mono">
                  {agent.confidenceScore}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conversation Logs */}
        <div className="space-y-3 pt-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                'flex flex-col text-xs leading-relaxed',
                msg.role === 'user' ? 'items-end' : 'items-start'
              )}
            >
              {msg.agent && (
                <span className="text-[10px] font-mono text-cyan-400 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {msg.agent}
                </span>
              )}
              <div
                className={cn(
                  'rounded-2xl p-3.5 max-w-[90%] shadow-md',
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-sm'
                    : 'glass-panel border border-white/10 text-slate-200 rounded-bl-sm'
                )}
              >
                {msg.text}
              </div>
              <span className="text-[9px] text-slate-500 font-mono mt-1">
                {msg.time}
              </span>
            </div>
          ))}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono">
              <Bot className="w-3.5 h-3.5 animate-bounce" />
              <span>Synthesizing agent response...</span>
            </div>
          )}
        </div>
      </div>

      {/* Input Tray */}
      <div className="p-4 border-t border-white/10 bg-slate-950/60">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask AI Copilot to groom, plan or test..."
            className="w-full h-10 pl-3.5 pr-10 rounded-xl text-xs bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isSending}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-2 px-1">
          <span>SprintFlow Model: Gemini 1.5 Pro</span>
          <span className="text-emerald-400">Low Latency</span>
        </div>
      </div>
    </aside>
  );
}
