'use client';

import * as React from 'react';
import { Users, Wifi, WifiOff, Sparkles, Filter } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PresenceUser } from '@/types';
import { ConnectionState } from '@/services/realtimeManager';

export interface TeamPresenceBarProps {
  presenceUsers: PresenceUser[];
  connectionState: ConnectionState;
  selectedAssigneeFilter?: string | null;
  onSelectAssigneeFilter?: (userName: string | null) => void;
}

export function TeamPresenceBar({
  presenceUsers,
  connectionState,
  selectedAssigneeFilter,
  onSelectAssigneeFilter,
}: TeamPresenceBarProps) {
  const getStatusBadge = () => {
    switch (connectionState) {
      case 'connected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Supabase Realtime Live</span>
          </span>
        );
      case 'connecting':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>Connecting WebSocket...</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-500/10 border border-slate-500/30 text-slate-400">
            <WifiOff className="w-3 h-3 text-slate-400" />
            <span>Local Sync Fallback</span>
          </span>
        );
    }
  };

  return (
    <div className="glass-panel p-3.5 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
      {/* Left: Active Presence Roster */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-4 h-4" />
          </div>
          <span className="text-xs text-slate-300 font-medium hidden sm:inline">
            Active Collaborators:
          </span>
        </div>

        {/* Overlapping Avatars */}
        <div className="flex items-center -space-x-2">
          {presenceUsers.map((user) => {
            const isSelected = selectedAssigneeFilter === user.name;
            return (
              <button
                key={user.userId}
                type="button"
                onClick={() =>
                  onSelectAssigneeFilter?.(isSelected ? null : user.name)
                }
                title={`${user.name} (${user.role}) - Click to filter board`}
                className={`relative transition-transform duration-200 hover:scale-110 hover:z-20 cursor-pointer ${
                  isSelected ? 'scale-110 ring-2 ring-indigo-500 rounded-full z-10' : ''
                }`}
              >
                <Avatar
                  src={user.avatar}
                  fallback={user.name}
                  status={user.status}
                  size="sm"
                  className="border-2 border-[#0B0F19]"
                />
              </button>
            );
          })}
        </div>

        {selectedAssigneeFilter && (
          <button
            type="button"
            onClick={() => onSelectAssigneeFilter?.(null)}
            className="flex items-center gap-1 text-[11px] font-mono text-indigo-400 hover:text-indigo-300 ml-2"
          >
            <span>Filtering: {selectedAssigneeFilter}</span>
            <span className="text-slate-500 underline ml-1">Clear</span>
          </button>
        )}
      </div>

      {/* Right: Live Realtime Status Pill */}
      <div className="flex items-center gap-2">
        {getStatusBadge()}
      </div>
    </div>
  );
}

