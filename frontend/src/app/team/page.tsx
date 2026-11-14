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
  Award,
  Globe,
  Mail
} from 'lucide-react';
import { motion } from 'framer-motion';

import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface TeamSocialLinks {
  linkedin?: string;
  github?: string;
  portfolio?: string;
  email?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  isGuide?: boolean;
  image?: string;
  initials: string;
  imagePosition?: string;
  socials?: TeamSocialLinks;
}

// Brand SVG Icons for crisp high-resolution rendering
function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function LinkedinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

// Reusable social links bar that displays only icons for provided links
function SocialLinksBar({
  socials,
  memberName,
  variant = 'card',
}: {
  socials?: TeamSocialLinks;
  memberName: string;
  variant?: 'card' | 'guide';
}) {
  if (!socials) return null;

  const hasAny = Boolean(
    socials.github || socials.linkedin || socials.portfolio || socials.email
  );
  if (!hasAny) return null;

  const getPortfolioUrl = (url?: string) => {
    if (!url) return '';
    return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
  };

  const getEmailUrl = (email?: string) => {
    if (!email) return '';
    return email.startsWith('mailto:') ? email : `mailto:${email}`;
  };

  const isGuide = variant === 'guide';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`flex items-center gap-1.5 ${
        isGuide
          ? 'pt-2 flex-wrap justify-center md:justify-start'
          : 'pt-3 mt-3 border-t border-line/60 w-full justify-center'
      }`}
    >
      {/* GitHub */}
      {socials.github && (
        <a
          href={socials.github}
          target="_blank"
          rel="noopener noreferrer"
          title={`${memberName}'s GitHub`}
          className={`rounded-xl border transition-all duration-200 flex items-center justify-center text-muted hover:text-white hover:bg-white/10 hover:border-signal/50 hover:scale-105 active:scale-95 shadow-sm ${
            isGuide
              ? 'px-3 py-1.5 bg-surface-2 border-line text-xs gap-1.5'
              : 'w-8 h-8 bg-surface-2 border-line'
          }`}
        >
          <GithubIcon className="w-3.5 h-3.5" />
          {isGuide && <span className="font-mono text-[11px]">GitHub</span>}
        </a>
      )}

      {/* LinkedIn */}
      {socials.linkedin && (
        <a
          href={socials.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          title={`${memberName}'s LinkedIn`}
          className={`rounded-xl border transition-all duration-200 flex items-center justify-center text-muted hover:text-[#0077b5] hover:bg-[#0077b5]/15 hover:border-[#0077b5]/50 hover:scale-105 active:scale-95 shadow-sm ${
            isGuide
              ? 'px-3 py-1.5 bg-surface-2 border-line text-xs gap-1.5'
              : 'w-8 h-8 bg-surface-2 border-line'
          }`}
        >
          <LinkedinIcon className="w-3.5 h-3.5" />
          {isGuide && <span className="font-mono text-[11px]">LinkedIn</span>}
        </a>
      )}

      {/* Portfolio / Personal Website */}
      {socials.portfolio && (
        <a
          href={getPortfolioUrl(socials.portfolio)}
          target="_blank"
          rel="noopener noreferrer"
          title={`${memberName}'s Portfolio Website`}
          className={`rounded-xl border transition-all duration-200 flex items-center justify-center text-muted hover:text-signal hover:bg-signal/15 hover:border-signal/50 hover:scale-105 active:scale-95 shadow-sm ${
            isGuide
              ? 'px-3 py-1.5 bg-surface-2 border-line text-xs gap-1.5'
              : 'w-8 h-8 bg-surface-2 border-line'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          {isGuide && <span className="font-mono text-[11px]">Portfolio</span>}
        </a>
      )}

      {/* Email */}
      {socials.email && (
        <a
          href={getEmailUrl(socials.email)}
          title={`Email ${memberName}`}
          className={`rounded-xl border transition-all duration-200 flex items-center justify-center text-muted hover:text-warn hover:bg-warn/15 hover:border-warn/50 hover:scale-105 active:scale-95 shadow-sm ${
            isGuide
              ? 'px-3 py-1.5 bg-surface-2 border-line text-xs gap-1.5'
              : 'w-8 h-8 bg-surface-2 border-line'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          {isGuide && <span className="font-mono text-[11px]">Email</span>}
        </a>
      )}
    </div>
  );
}

// Distinguished Project Guide
const GUIDE_MEMBER: TeamMember = {
  id: 'member-guide',
  name: 'CH. JYOTHI',
  role: 'Project Guide & Assistant Professor',
  isGuide: true,
  initials: 'CJ',
  image: '/team/jyothi.jpg',
  imagePosition: 'center 20%',
  socials: {
    email: 'jyoha1989@gmail.com',
  },
};

// 4 Core Student Engineers & Researchers
const CORE_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-deepshika',
    name: 'Kalathingal Deepshika',
    role: 'Team Lead',
    initials: 'KD',
    image: '/team/deepshika.jpg',
    imagePosition: 'center top',
    socials: {
      email: 'deepshikakalathingal@gmail.com',
    },
  },
  {
    id: 'member-jashwanth',
    name: 'Beeravolu Jashwanth Reddy',
    role: 'Team Member',
    initials: 'JR',
    image: '/team/jashwanth.jpg',
    imagePosition: 'center top',
    socials: {
      email: 'jashwanthreddybeeravolu@gmail.com',
      portfolio: 'https://jashwanthreddy.online',
      github: 'https://github.com/jashwanth2006-git',
      linkedin: 'https://www.linkedin.com/in/beeravolujashwanthreddy/',
    },
  },
  {
    id: 'member-tejaswini',
    name: 'Gundela Tejaswini',
    role: 'Team Member',
    initials: 'GT',
    image: '/team/tejaswini.jpg',
    imagePosition: 'center 20%',
    socials: {
      email: 'tejaswinigundela2005@gmail.com',
    },
  },
  {
    id: 'member-kalyani',
    name: 'Adepally Kalyani',
    role: 'Team Member',
    initials: 'AK',
    image: '/team/kalyani.jpg',
    imagePosition: 'center 38%',
    socials: {
      email: 'kalyanivamadepally@gmail.com',
    },
  },
];

const ALL_TEAM_MEMBERS: TeamMember[] = [GUIDE_MEMBER, ...CORE_TEAM_MEMBERS];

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
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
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

        {/* Project Guide Spotlight Banner with Full-Size Photo (Same Scale as Team Members) */}
        <div className="mb-16 max-w-4xl mx-auto rounded-3xl p-6 sm:p-8 bg-surface border-2 border-warn/35 shadow-2xl shadow-warn/5 relative overflow-hidden flex flex-col md:flex-row items-center gap-7 sm:gap-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-warn/5 rounded-full blur-3xl pointer-events-none -z-0" />

          {/* Large Square Photo Frame - Exact Same Scale as Team Cards */}
          <div className="w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 aspect-square rounded-2xl overflow-hidden border-2 border-warn/40 shrink-0 shadow-2xl relative select-none bg-surface-2">
            {GUIDE_MEMBER.image ? (
              <img
                src={GUIDE_MEMBER.image}
                alt={GUIDE_MEMBER.name}
                className="w-full h-full object-cover"
                style={{
                  objectPosition: GUIDE_MEMBER.imagePosition || 'center 20%',
                  imageRendering: 'auto',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0)',
                }}
                loading="eager"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-warn bg-warn/10">
                <span className="text-4xl font-bold font-mono text-warn">CJ</span>
                <span className="text-xs font-mono uppercase tracking-wider text-warn/80 mt-2">Guide</span>
              </div>
            )}
          </div>

          {/* Guide Credentials & Academic Details */}
          <div className="text-center md:text-left flex-1 space-y-3 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-warn/10 text-warn border border-warn/30 text-xs font-mono font-semibold">
              <Award className="w-4 h-4 text-warn" />
              <span>Project Guide & Academic Mentor</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
              Assistant Professor CH. JYOTHI
            </h3>

            <p className="text-sm text-text/90 font-medium">
              Department of Computer Science and Engineering (AI&ML)
            </p>

            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              AVN Institute of Engineering and Technology, Hyderabad, Telangana, India.
            </p>

            {/* Mentorship Focus Highlights */}
            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-surface-2 border border-line text-[11px] font-mono text-muted">
                System Architecture
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface-2 border border-line text-[11px] font-mono text-muted">
                AI Agent Orchestration
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface-2 border border-line text-[11px] font-mono text-muted">
                Quality Assurance Research
              </span>
            </div>

            {/* Guide Social Links if available */}
            {GUIDE_MEMBER.socials && Object.values(GUIDE_MEMBER.socials).some(Boolean) && (
              <SocialLinksBar socials={GUIDE_MEMBER.socials} memberName={GUIDE_MEMBER.name} variant="guide" />
            )}
          </div>
        </div>

        {/* Section Title for Student Builders */}
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-line">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-text">Core Engineering & Research Team</h2>
            <p className="text-xs text-muted font-mono mt-0.5">Core student engineers & researchers behind SprintFlow AI</p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-surface-2 border border-line text-signal">
            4 Engineers
          </span>
        </div>

        {/* Clean Symmetrical 4-Card Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
          {CORE_TEAM_MEMBERS.map((member) => {
            const isTeamLead = member.role === 'Team Lead';

            return (
              <div
                key={member.id}
                className={`group relative rounded-2xl p-5 border transition-all duration-300 flex flex-col items-center text-center bg-surface select-none hover:-translate-y-1 ${
                  isTeamLead
                    ? 'border-signal/40 hover:border-signal hover:shadow-[0_0_30px_rgba(210,255,0,0.12)]'
                    : 'border-line hover:border-signal/50 hover:shadow-[0_0_25px_rgba(255,255,255,0.06)]'
                }`}
              >
                {/* 1. Member Avatar / Photo Frame */}
                <div
                  className={`relative w-full aspect-square mb-5 rounded-2xl overflow-hidden border flex items-center justify-center bg-surface-2 ring-1 ring-white/10 shadow-lg ${
                    isTeamLead
                      ? 'border-signal/40'
                      : 'border-line'
                  }`}
                >
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: member.imagePosition || 'center top',
                        imageRendering: 'auto',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'translateZ(0)',
                      }}
                      loading="eager"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-center p-3">
                      <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold font-mono shadow-md bg-surface text-text border border-line">
                        {member.initials}
                      </div>
                      <span className="text-[10px] font-mono text-muted uppercase tracking-wider">
                        Team Member
                      </span>
                    </div>
                  )}
                </div>

                {/* 2. Member Name */}
                <h3 className="text-sm font-semibold tracking-tight text-text mb-2 group-hover:text-signal transition-colors">
                  {member.name}
                </h3>

                {/* 3. Member Role Badge */}
                <div className="mt-auto pt-1">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                      isTeamLead
                        ? 'bg-signal/10 text-signal border-signal/30'
                        : 'bg-surface-2 text-muted border-line'
                    }`}
                  >
                    {member.role}
                  </span>
                </div>

                {/* 4. Social Links (Rendered only if member has socials) */}
                <SocialLinksBar socials={member.socials} memberName={member.name} variant="card" />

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
            <Link href="/register" prefetch={true}>
              <Button size="lg" className="rounded-full px-7 font-mono text-xs">
                <span>Start Free Trial</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/pricing" prefetch={true}>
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
