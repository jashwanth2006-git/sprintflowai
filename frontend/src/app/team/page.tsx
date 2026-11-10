'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Cpu,
  HeartHandshake,
  GraduationCap,
  Building2,
  Award
} from 'lucide-react';

import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  isGuide?: boolean;
  image?: string;
  initials: string;
}

// Team sequence:
// 1. Guide (CH. JYOTHI)
// 2. Kalathingal Deepshika (Team Lead)
// 3. Beeravolu Jashwanth Reddy (Team Member)
// 4. Gundela Tejaswini (Team Member)
// 5. Adepally Kalyani (Team Member)
const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-guide',
    name: 'CH. JYOTHI',
    role: 'Project Guide',
    isGuide: true,
    initials: 'CJ',
    image: '', // Placeholder for guide image
  },
  {
    id: 'member-deepshika',
    name: 'Kalathingal Deepshika',
    role: 'Team Lead',
    initials: 'KD',
    image: '', // Placeholder for Deepshika image
  },
  {
    id: 'member-jashwanth',
    name: 'Beeravolu Jashwanth Reddy',
    role: 'Team Member',
    initials: 'JR',
    image: '', // Placeholder for Jashwanth image
  },
  {
    id: 'member-tejaswini',
    name: 'Gundela Tejaswini',
    role: 'Team Member',
    initials: 'GT',
    image: '', // Placeholder for Tejaswini image
  },
  {
    id: 'member-kalyani',
    name: 'Adepally Kalyani',
    role: 'Team Member',
    initials: 'AK',
    image: '', // Placeholder for Kalyani image
  },
];

export default function TeamPage() {
  return (
    <div className="relative min-h-screen bg-ink text-text selection:bg-signal selection:text-signal-ink overflow-x-hidden font-sans">
      
      {/* 1px Faint Grid Overlay across team page */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-grid-faint opacity-60" />

      {/* Floating Header Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-block mb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              <span className="text-signal font-bold">01</span> — THE BUILDERS & RESEARCHERS
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text tracking-tight leading-[1.1]">
            Meet the Builders of <span className="text-signal">SprintFlow AI</span>
          </h1>

          <p className="text-base sm:text-lg text-muted leading-relaxed">
            Developed under the esteemed guidance of <strong className="text-text">Assistant Professor CH. JYOTHI</strong> by the Department of Computer Science and Engineering (AI&ML), AVN Institute of Engineering and Technology, Hyderabad.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-muted font-mono">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-line">
              <Building2 className="w-3.5 h-3.5 text-signal" />
              AVNIET, Hyderabad, India
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-line">
              <GraduationCap className="w-3.5 h-3.5 text-signal" />
              B.Tech Major Project • CSE (AI&ML)
            </span>
          </div>
        </div>

        {/* Clean Team Members Grid (Image, Name, Role Only) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 sm:gap-6 mb-24">
          {TEAM_MEMBERS.map((member) => {
            const isGuide = member.isGuide;
            const isTeamLead = member.role === 'Team Lead';

            return (
              <div
                key={member.id}
                className={`group relative rounded-2xl p-5 border transition-all duration-200 flex flex-col items-center text-center bg-surface ${
                  isGuide
                    ? 'border-warn/40 hover:border-warn'
                    : isTeamLead
                    ? 'border-signal/40 hover:border-signal'
                    : 'border-line hover:border-line/80'
                }`}
              >
                {/* 1. Member Avatar / Photo Frame */}
                <div
                  className={`relative w-full aspect-square mb-5 rounded-xl overflow-hidden border flex items-center justify-center bg-surface-2 ${
                    isGuide
                      ? 'border-warn/30'
                      : isTeamLead
                      ? 'border-signal/30'
                      : 'border-line'
                  }`}
                >
                  {member.image ? (
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      className="object-cover object-center"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-center p-3">
                      <div
                        className={`w-16 h-16 rounded-xl flex items-center justify-center text-xl font-bold font-mono ${
                          isGuide
                            ? 'bg-warn/15 text-warn border border-warn/30'
                            : isTeamLead
                            ? 'bg-signal/15 text-signal border border-signal/30'
                            : 'bg-surface text-text border border-line'
                        }`}
                      >
                        {member.initials}
                      </div>
                      <span className="text-[10px] font-mono text-muted uppercase tracking-wider">
                        Photo Placeholder
                      </span>
                    </div>
                  )}
                </div>

                {/* 2. Member Name */}
                <h3 className="text-sm font-semibold tracking-tight text-text mb-2">
                  {member.name}
                </h3>

                {/* 3. Member Role Badge */}
                <div className="mt-auto pt-1">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                      isGuide
                        ? 'bg-warn/10 text-warn border-warn/30'
                        : isTeamLead
                        ? 'bg-signal/10 text-signal border-signal/30'
                        : 'bg-surface-2 text-muted border-line'
                    }`}
                  >
                    {member.role}
                  </span>
                </div>

              </div>
            );
          })}
        </div>

        {/* Values & Principles Section */}
        <div className="rounded-3xl p-8 sm:p-12 bg-surface border border-line relative overflow-hidden mb-20 shadow-xl">
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs uppercase tracking-wider text-signal block mb-2">
              CORE PHILOSOPHY
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-text mb-3">
              How We Engineer Autonomous Agile
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Our engineering philosophy blends human domain mastery with resilient, multi-agent AI loops to eliminate sprint friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-surface-2 border border-line space-y-3">
              <div className="w-9 h-9 rounded-lg bg-surface border border-line flex items-center justify-center text-signal">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-text">Zero Hallucination Grounding</h4>
              <p className="text-xs text-muted leading-relaxed">
                Knowledge agents cite exact document chunk references and refuse ungrounded queries, ensuring reliable technical facts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-2 border border-line space-y-3">
              <div className="w-9 h-9 rounded-lg bg-surface border border-line flex items-center justify-center text-signal">
                <Cpu className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-text">Human-in-the-Loop Governance</h4>
              <p className="text-xs text-muted leading-relaxed">
                AI agents generate user stories, code suggestions, and action items, but human engineers maintain absolute approval authority.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-2 border border-line space-y-3">
              <div className="w-9 h-9 rounded-lg bg-surface border border-line flex items-center justify-center text-signal">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-text">Multi-Role Harmony</h4>
              <p className="text-xs text-muted leading-relaxed">
                Platform Admin, PMs, Developers, QA, and Clients each have tailored views designed specifically for their agile responsibilities.
              </p>
            </div>
          </div>
        </div>

        {/* Join Us / CTA Section */}
        <div className="text-center py-12 px-6 rounded-3xl bg-surface border border-line">
          <h3 className="text-xl sm:text-2xl font-bold text-text mb-3">
            Want to collaborate with our team?
          </h3>
          <p className="text-sm text-muted max-w-xl mx-auto mb-6">
            We are always excited to connect with engineers, researchers, and partners passionate about the future of AI-driven project management.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="rounded-full px-7 font-mono text-xs">
                <span>Start Free Trial</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline" className="rounded-full px-7 font-mono text-xs">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>

      </main>

      {/* Site Footer */}
      <Footer />

    </div>
  );
}
