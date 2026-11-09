'use client';

import Image from 'next/image';
import { MessageSquare } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#070A11] pt-16 pb-12 text-slate-400 text-sm relative">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-white/[0.06]">
        
        {/* Brand Column */}
        <div className="md:col-span-2 space-y-4">
          <a href="#" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 p-[1.5px]">
              <div className="w-full h-full bg-white/95 rounded-[9px] flex items-center justify-center p-1 overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="SprintFlow AI Logo"
                  width={30}
                  height={30}
                  className="object-contain"
                />
              </div>
            </div>
            <span className="font-heading font-bold text-xl text-white tracking-tight">
              SprintFlow <span className="text-gradient">AI</span>
            </span>
          </a>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
            Agentic AI Powered Agile Project Management Platform. Automating sprint planning, backlog refinement, QA, and risk analysis for modern engineering teams.
          </p>
          <div className="flex items-center gap-3 pt-2">
            {/* GitHub SVG */}
            <a href="#" className="w-9 h-9 rounded-lg glass-panel flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>
            {/* Twitter / X SVG */}
            <a href="#" className="w-9 h-9 rounded-lg glass-panel flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            {/* LinkedIn SVG */}
            <a href="#" className="w-9 h-9 rounded-lg glass-panel flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.75a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9z"/>
              </svg>
            </a>
            <a href="#" className="w-9 h-9 rounded-lg glass-panel flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all">
              <MessageSquare className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Product Links */}
        <div>
          <h4 className="font-heading font-bold text-sm text-white mb-4">Product</h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
            <li><a href="#agents" className="hover:text-white transition-colors">AI Agents</a></li>
            <li><a href="#solutions" className="hover:text-white transition-colors">Solutions</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Enterprise</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Changelog</a></li>
          </ul>
        </div>

        {/* Resources Links */}
        <div>
          <h4 className="font-heading font-bold text-sm text-white mb-4">Resources</h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li><a href="/team" className="hover:text-white transition-colors">Team</a></li>
            <li><a href="/pricing" className="hover:text-white transition-colors">Pricing</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
            <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Agile Playbook</a></li>
          </ul>
        </div>

        {/* Legal Links */}
        <div>
          <h4 className="font-heading font-bold text-sm text-white mb-4">Legal & Support</h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
            <li><a href="#" className="hover:text-white transition-colors">System Status</a></li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div>
          © {new Date().getFullYear()} SprintFlow AI Inc. All rights reserved.
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-slate-300 transition-colors">GitHub</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Privacy</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Terms</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  );
}
