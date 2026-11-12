'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ArrowRight, LayoutDashboard, Menu, X, Command } from 'lucide-react';
import ProfileMenu from '@/components/dashboard/layout/ProfileMenu';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('developer');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 20);
  });

  useEffect(() => {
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
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('sprintflow-role-change', syncAuth);
    };
  }, []);

  const navLinks = [
    { label: 'Product', href: '/#mesh' },
    { label: 'Agents', href: '/#agents' },
    { label: 'Lifecycle', href: '/#lifecycle' },
    { label: 'Roles', href: '/#roles' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Team', href: '/team' },
  ];

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none">
        <div
          className={`max-w-6xl xl:max-w-7xl mx-auto rounded-full border transition-all duration-300 pointer-events-auto flex items-center justify-between ${
            scrolled
              ? 'py-2 px-4 sm:px-6 bg-ink/90 backdrop-blur-xl border-line shadow-2xl shadow-ink/80'
              : 'py-2.5 px-5 sm:px-7 bg-surface/85 backdrop-blur-lg border-line/80 shadow-lg shadow-black/20'
          }`}
        >
          {/* Left: Official SprintFlow Circuit Logo + Clean Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-surface-2 border border-line p-1 flex items-center justify-center overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
              <img
                src="/logo.png"
                alt="SprintFlow AI Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-semibold text-base sm:text-lg tracking-tight text-text flex items-center gap-1">
              <span>SprintFlow</span>
              <span className="font-mono text-xs text-muted font-normal ml-0.5">AI</span>
            </span>
          </Link>

          {/* Center: Clean Text Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-3.5 py-1.5 text-xs font-medium text-muted hover:text-text rounded-full hover:bg-surface-2 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Auth & Command actions */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Command palette hint */}
            <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-md border border-line bg-surface-2/60 text-[11px] font-mono text-muted">
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>

            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <span className="hidden lg:inline-block font-mono text-[11px] px-2.5 py-1 rounded-md bg-surface-2 border border-line text-muted uppercase font-medium">
                  {userRole}
                </span>

                <ProfileMenu />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-medium text-muted hover:text-text transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-1.5 rounded-full bg-signal text-signal-ink font-semibold text-xs hover:brightness-105 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  <span>Start free</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex items-center gap-2 sm:hidden">
            {isLoggedIn && <ProfileMenu />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-surface-2 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer / Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 top-20 z-50 p-6 rounded-3xl bg-surface border border-line shadow-2xl backdrop-blur-2xl sm:hidden"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 rounded-xl text-sm font-medium text-text hover:bg-surface-2 transition-colors"
                >
                  {item.label}
                </a>
              ))}

              <div className="pt-4 border-t border-line flex flex-col gap-2.5">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 px-4 rounded-xl bg-surface-2 border border-line text-text font-medium text-sm flex items-center gap-2"
                    >
                      <span>My Profile & Account</span>
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-3 rounded-xl bg-signal text-signal-ink font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Open Dashboard</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-xl border border-line text-center text-sm font-medium text-text hover:bg-surface-2 transition-colors"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-xl bg-signal text-signal-ink font-semibold text-sm text-center shadow-lg shadow-signal/20"
                    >
                      Start free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
