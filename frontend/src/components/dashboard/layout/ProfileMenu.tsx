'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { User, Settings, CreditCard, LogOut, Sparkles, LayoutDashboard } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function ProfileMenu() {
  const router = useRouter();
  const [userName, setUserName] = useState('Jashwanth Reddy');
  const [userEmail, setUserEmail] = useState('jashwanth@sprintflow.ai');
  const [userAvatar, setUserAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80');

  useEffect(() => {
    const savedUser = localStorage.getItem('sprintflow_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.name) setUserName(parsed.name);
        if (parsed.email) setUserEmail(parsed.email);
        if (parsed.avatar) setUserAvatar(parsed.avatar);
      } catch (e) {
        // Fallback defaults
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('sprintflow_user');
    window.location.href = '/login';
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center rounded-full p-0.5 border border-white/10 hover:border-indigo-500/50 transition-all focus:outline-none glass-panel group">
        <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-indigo-500/40 group-hover:ring-indigo-500/80 transition-all">
          <Image
            src={userAvatar}
            alt="User Profile Avatar"
            width={36}
            height={36}
            className="object-cover w-full h-full"
          />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-900 rounded-full" />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60 glass-panel border-white/10 bg-[#0B0F19]/95 backdrop-blur-2xl text-slate-200 p-2 shadow-2xl z-50">
        <DropdownMenuLabel className="p-2.5">
          <div className="text-sm font-bold text-white font-heading">{userName}</div>
          <div className="text-xs text-slate-400 font-normal font-mono truncate">{userEmail}</div>
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Pro Active</span>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-white/10" />

        <DropdownMenuItem onClick={() => router.push('/dashboard')} className="flex items-center gap-2.5 cursor-pointer text-xs py-2.5 rounded-lg hover:bg-white/[0.08]">
          <LayoutDashboard className="w-4 h-4 text-indigo-400" />
          <span>Dashboard System</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => router.push('/pricing')} className="flex items-center gap-2.5 cursor-pointer text-xs py-2.5 rounded-lg hover:bg-white/[0.08]">
          <CreditCard className="w-4 h-4 text-cyan-400" />
          <span>Billing & Plans</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => router.push('/dashboard/admin')} className="flex items-center gap-2.5 cursor-pointer text-xs py-2.5 rounded-lg hover:bg-white/[0.08]">
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Workspace Settings</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-white/10" />

        <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2.5 cursor-pointer text-xs py-2.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 focus:text-rose-300">
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
