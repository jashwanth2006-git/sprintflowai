'use client';

import { Menu, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import Breadcrumb from './Breadcrumb';
import RoleSwitcher from './RoleSwitcher';
import NotificationDropdown from './NotificationDropdown';
import ProfileMenu from './ProfileMenu';

interface NavbarProps {
  onMenuToggle: () => void;
}

export default function DashboardNavbar({ onMenuToggle }: NavbarProps) {
  return (
    <header className="h-16 border-b border-white/10 bg-[#0B0F19]/90 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      
      {/* Left: Mobile Toggle & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-xl glass-panel border border-white/10 text-slate-300 hover:text-white lg:hidden"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="hidden sm:block">
          <Breadcrumb />
        </div>
      </div>

      {/* Center: Quick Search Bar */}
      <div className="hidden md:flex items-center relative w-72 lg:w-96">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input
          placeholder="Search sprints, tasks, AI agents... (Ctrl + K)"
          className="pl-10 pr-12 bg-slate-950/80 border-slate-800 text-slate-100 focus-visible:ring-indigo-500 rounded-full h-9 text-xs"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-500 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
          ⌘K
        </kbd>
      </div>

      {/* Right: Actions (Role Switcher, Notifications, Profile) */}
      <div className="flex items-center gap-3">
        <RoleSwitcher />
        <NotificationDropdown />
        <ProfileMenu />
      </div>

    </header>
  );
}
