'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import ProfileMenu from '@/components/dashboard/layout/ProfileMenu';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('developer');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);

    // Check if user session exists in localStorage
    const syncAuth = () => {
      const savedUser = localStorage.getItem('sprintflow_user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setIsLoggedIn(true);
          if (parsed.role && parsed.role !== 'unassigned') {
            setUserRole(parsed.role);
          } else {
            setUserRole('unassigned');
          }
        } catch {
          setIsLoggedIn(false);
        }
      } else {
        setIsLoggedIn(false);
      }
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener('sprintflow-role-change', syncAuth);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('sprintflow-role-change', syncAuth);
    };
  }, []);

  const dashboardPath = '/dashboard';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-[#0B0F19]/85 backdrop-blur-xl shadow-xl shadow-indigo-950/20 ${
        scrolled ? 'py-3 bg-[#0B0F19]/95' : 'py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-[1.5px] shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/45 transition-all duration-300">
            <div className="w-full h-full bg-white/95 rounded-[10px] flex items-center justify-center p-1 overflow-hidden shadow-inner">
              <Image
                src="/logo.png"
                alt="SprintFlow AI Logo"
                width={34}
                height={34}
                className="object-contain group-hover:scale-110 transition-transform duration-300"
                priority
              />
            </div>
          </div>
          <span className="font-heading font-bold text-xl tracking-tight text-white flex items-center gap-1.5">
            SprintFlow <span className="text-gradient">AI</span>
          </span>
        </Link>

        {/* Action Buttons / Dynamic User Auth State */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Team Page Link */}
          <Link
            href="/team"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2"
          >
            Team
          </Link>

          {/* Pricing Link */}
          <Link
            href="/pricing"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2"
          >
            Pricing
          </Link>

          {isLoggedIn ? (
            /* Logged In: Role-based Dashboard button + Profile Avatar Menu */
            <div className="flex items-center gap-3">
              <Link href={dashboardPath}>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-medium px-5 rounded-full shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 group flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                  <ArrowRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
              
              <ProfileMenu />
            </div>
          ) : (
            /* Not Logged In: Login link & Get Started Button */
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2"
              >
                Login
              </Link>
              <Link href="/register">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-medium px-5 rounded-full shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
