'use client';

import * as React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { TopDashboardNav } from '@/components/layout/TopDashboardNav';
import { RightPanel } from '@/components/layout/RightPanel';
import { ToastProvider } from '@/components/ui/toast';
import { useRealtimeRoleSync } from '@/hooks/useRealtimeRoleSync';

export interface AppShellProps {
  children: React.ReactNode;
  showRightPanelByDefault?: boolean;
}

function RealtimeRoleSyncListener() {
  useRealtimeRoleSync();
  return null;
}

export function AppShell({
  children,
  showRightPanelByDefault = false,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [rightPanelOpen, setRightPanelOpen] = React.useState(showRightPanelByDefault);

  return (
    <ToastProvider>
      <RealtimeRoleSyncListener />
      <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden">
        
        {/* Mobile Slide-out Drawer */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Row 1: Top Brand & Tool Header */}
        <TopNavbar
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          onRightPanelToggle={() => setRightPanelOpen(!rightPanelOpen)}
          isRightPanelOpen={rightPanelOpen}
        />

        {/* Row 2: Top Dashboard Navigation (Horizontal Tabs + "More v" Dropdown) */}
        <TopDashboardNav />

        {/* Row 3: Full-Width Main Content Viewport */}
        <div className="flex-1 flex min-w-0 relative">
          <main className="flex-1 p-4 sm:p-6 md:p-8 w-full min-w-0">
            {children}
          </main>

          {/* AI Copilot & Telemetry Right Panel */}
          <RightPanel
            isOpen={rightPanelOpen}
            onClose={() => setRightPanelOpen(false)}
          />
        </div>

        {/* Application Footer */}
        <footer className="py-4 px-6 border-t border-white/[0.08] text-center text-xs text-slate-500 font-mono">
          SprintFlow AI • Autonomous Agile Project Management Platform • v1.4.0
        </footer>

      </div>
    </ToastProvider>
  );
}
