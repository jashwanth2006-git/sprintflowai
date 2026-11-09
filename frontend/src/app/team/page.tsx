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
    <div className="relative min-h-screen bg-[#0B0F19] text-[#94A3B8] overflow-x-hidden selection:bg-indigo-600 selection:text-white font-sans">
      
      {/* Background Ambient Mesh Orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-tr from-blue-600/25 via-indigo-600/25 to-purple-600/25 rounded-full blur-[140px] opacity-70" />
        <div className="absolute top-[35%] right-[5%] w-[450px] h-[450px] bg-cyan-500/15 rounded-full blur-[120px]" />
        <div className="absolute top-[65%] left-[5%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[130px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-80" />
      </div>

      {/* Floating Header Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>AVN Institute of Engineering and Technology • CSE (AI&ML)</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-white tracking-tight leading-[1.1]">
            Meet the Builders of <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">SprintFlow AI</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Developed under the esteemed guidance of <strong className="text-white">Assistant Professor CH. JYOTHI</strong> by the Department of Computer Science and Engineering (AI&ML), AVN Institute of Engineering and Technology, Hyderabad.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/60 border border-white/5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              AVNIET, Hyderabad, India
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/60 border border-white/5">
              <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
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
                className={`group relative rounded-3xl p-5 backdrop-blur-xl shadow-xl transition-all duration-300 flex flex-col items-center text-center ${
                  isGuide
                    ? 'bg-gradient-to-b from-amber-500/[0.08] via-[#0F172A]/90 to-[#0F172A]/90 border border-amber-500/30 hover:border-amber-400/60 shadow-amber-500/10 hover:shadow-amber-500/20'
                    : isTeamLead
                    ? 'bg-gradient-to-b from-cyan-500/[0.08] via-[#0F172A]/90 to-[#0F172A]/90 border border-cyan-500/30 hover:border-cyan-400/60 shadow-cyan-500/10 hover:shadow-cyan-500/20'
                    : 'bg-[#0F172A]/80 border border-white/10 hover:border-indigo-500/50 shadow-indigo-500/10 hover:shadow-indigo-500/20'
                }`}
              >
                {/* Top Glow on Hover */}
                <div
                  className={`absolute inset-0 rounded-3xl bg-gradient-to-b opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${
                    isGuide
                      ? 'from-amber-500/10 via-transparent to-transparent'
                      : isTeamLead
                      ? 'from-cyan-500/10 via-transparent to-transparent'
                      : 'from-indigo-500/10 via-transparent to-transparent'
                  }`}
                />

                {/* 1. Member Avatar / Photo Frame */}
                <div
                  className={`relative w-full aspect-square mb-5 rounded-2xl overflow-hidden border flex items-center justify-center group-hover:scale-[1.02] transition-transform duration-300 shadow-inner ${
                    isGuide
                      ? 'bg-gradient-to-tr from-amber-950/40 via-slate-900 to-slate-900 border-amber-500/30'
                      : isTeamLead
                      ? 'bg-gradient-to-tr from-cyan-950/40 via-slate-900 to-slate-900 border-cyan-500/30'
                      : 'bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border-white/10'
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
                        className={`w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold font-heading text-white shadow-lg ${
                          isGuide
                            ? 'bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-500 shadow-amber-500/30 ring-2 ring-amber-400/30'
                            : isTeamLead
                            ? 'bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 shadow-cyan-500/30 ring-2 ring-cyan-400/30'
                            : 'bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 shadow-indigo-500/30'
                        }`}
                      >
                        {member.initials}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                        Photo Placeholder
                      </span>
                    </div>
                  )}
                </div>

                {/* 2. Member Name */}
                <h3
                  className={`text-base font-heading font-bold tracking-tight mb-2 transition-colors ${
                    isGuide
                      ? 'text-white group-hover:text-amber-300'
                      : isTeamLead
                      ? 'text-white group-hover:text-cyan-300'
                      : 'text-white group-hover:text-indigo-300'
                  }`}
                >
                  {member.name}
                </h3>

                {/* 3. Member Role Badge */}
                <div className="mt-auto pt-1">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide border shadow-sm ${
                      isGuide
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : isTeamLead
                        ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                        : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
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
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-b from-[#0F172A] to-[#0B0F19] border border-white/10 relative overflow-hidden mb-20 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-2xl mb-10">
            <Badge variant="outline" size="sm" className="mb-3 border-indigo-500/40 text-indigo-400">
              Core Philosophy
            </Badge>
            <h2 className="text-3xl font-heading font-bold text-white mb-3">
              How We Engineer Autonomous Agile
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Our engineering philosophy blends human domain mastery with resilient, multi-agent AI loops to eliminate sprint friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-base font-heading font-bold text-white">Zero Hallucination Grounding</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Knowledge agents cite exact document chunk references and refuse ungrounded queries, ensuring reliable technical facts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Cpu className="w-5 h-5" />
              </div>
              <h4 className="text-base font-heading font-bold text-white">Human-in-the-Loop Governance</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                AI agents generate user stories, code suggestions, and action items, but human engineers maintain absolute approval authority.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h4 className="text-base font-heading font-bold text-white">Multi-Role Harmony</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Platform Admin, PMs, Developers, QA, and Clients each have tailored views designed specifically for their agile responsibilities.
              </p>
            </div>
          </div>
        </div>

        {/* Join Us / CTA Section */}
        <div className="text-center py-12 px-6 rounded-3xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 border border-indigo-500/20 backdrop-blur-md">
          <h3 className="text-2xl sm:text-3xl font-heading font-bold text-white mb-3">
            Want to collaborate with our team?
          </h3>
          <p className="text-sm text-slate-400 max-w-xl mx-auto mb-6">
            We are always excited to connect with engineers, researchers, and partners passionate about the future of AI-driven project management.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-90 text-white font-semibold rounded-full px-8 shadow-xl shadow-indigo-500/25">
                <span>Start Free Trial</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline" className="border-white/10 hover:bg-white/[0.05] text-slate-200 rounded-full px-8">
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
