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
  X,
  Maximize2,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
  imagePosition?: string;
}

// Distinguished Project Guide
const GUIDE_MEMBER: TeamMember = {
  id: 'member-guide',
  name: 'CH. JYOTHI',
  role: 'Project Guide & Assistant Professor',
  isGuide: true,
  initials: 'CJ',
  image: '', // Placeholder for guide image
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
  },
  {
    id: 'member-jashwanth',
    name: 'Beeravolu Jashwanth Reddy',
    role: 'Team Member',
    initials: 'JR',
    image: '/team/jashwanth.jpg',
    imagePosition: 'center top',
  },
  {
    id: 'member-tejaswini',
    name: 'Gundela Tejaswini',
    role: 'Team Member',
    initials: 'GT',
    image: '/team/tejaswini.jpg',
    imagePosition: 'center 20%',
  },
  {
    id: 'member-kalyani',
    name: 'Adepally Kalyani',
    role: 'Team Member',
    initials: 'AK',
    image: '/team/kalyani.jpg',
    imagePosition: 'center 38%',
  },
];

export default function TeamPage() {
  // Lightbox Modal state for clicking on member photos
  const [activePhotoMember, setActivePhotoMember] = React.useState<TeamMember | null>(null);
  const [isZoomed, setIsZoomed] = React.useState<boolean>(false);

  // Active index for carousel in lightbox
  const activeIndex = React.useMemo(() => {
    if (!activePhotoMember) return -1;
    return CORE_TEAM_MEMBERS.findIndex((m) => m.id === activePhotoMember.id);
  }, [activePhotoMember]);

  // Navigate lightbox prev/next
  const handlePrev = React.useCallback(() => {
    if (activeIndex <= 0) {
      setActivePhotoMember(CORE_TEAM_MEMBERS[CORE_TEAM_MEMBERS.length - 1]);
    } else {
      setActivePhotoMember(CORE_TEAM_MEMBERS[activeIndex - 1]);
    }
    setIsZoomed(false);
  }, [activeIndex]);

  const handleNext = React.useCallback(() => {
    if (activeIndex >= CORE_TEAM_MEMBERS.length - 1) {
      setActivePhotoMember(CORE_TEAM_MEMBERS[0]);
    } else {
      setActivePhotoMember(CORE_TEAM_MEMBERS[activeIndex + 1]);
    }
    setIsZoomed(false);
  }, [activeIndex]);

  // Keyboard navigation & lock scroll
  React.useEffect(() => {
    if (!activePhotoMember) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePhotoMember(null);
        setIsZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activePhotoMember, handlePrev, handleNext]);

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

        {/* Project Guide Spotlight Banner */}
        <div className="mb-14 max-w-4xl mx-auto rounded-2xl p-6 sm:p-7 bg-surface border border-warn/30 shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-warn/10 border border-warn/30 text-warn flex flex-col items-center justify-center shrink-0 shadow-lg">
            <span className="text-2xl font-bold font-mono">CJ</span>
            <span className="text-[9px] font-mono uppercase tracking-wider text-warn/80 mt-1">Guide</span>
          </div>
          <div className="text-center sm:text-left flex-1 space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-warn/10 text-warn border border-warn/25 text-[11px] font-mono">
              <Award className="w-3.5 h-3.5" />
              <span>Project Mentorship & Guidance</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-text">
              Assistant Professor CH. JYOTHI
            </h3>
            <p className="text-xs sm:text-sm text-muted">
              Department of Computer Science and Engineering (AI&ML), AVN Institute of Engineering and Technology, Hyderabad.
            </p>
          </div>
        </div>

        {/* Section Title for Student Builders */}
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-line">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-text">Core Engineering & Research Team</h2>
            <p className="text-xs text-muted font-mono mt-0.5">Click any member photo to view full high-definition portrait</p>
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
                onClick={() => member.image && setActivePhotoMember(member)}
                className={`group relative rounded-2xl p-5 border transition-all duration-300 flex flex-col items-center text-center bg-surface cursor-pointer select-none hover:-translate-y-1 ${
                  isTeamLead
                    ? 'border-signal/40 hover:border-signal hover:shadow-[0_0_30px_rgba(210,255,0,0.12)]'
                    : 'border-line hover:border-signal/50 hover:shadow-[0_0_25px_rgba(255,255,255,0.06)]'
                }`}
              >
                {/* 1. Member Avatar / Photo Frame with Display-Time Enhancement */}
                <div
                  className={`relative w-full aspect-square mb-5 rounded-2xl overflow-hidden border flex items-center justify-center bg-surface-2 ring-1 ring-white/10 shadow-lg ${
                    isTeamLead
                      ? 'border-signal/40 group-hover:border-signal'
                      : 'border-line group-hover:border-signal/40'
                  }`}
                >
                  {member.image ? (
                    <>
                      {/* Enhanced Image with Display-Time Clarity & Denoising Filters */}
                      <img
                        src={member.image}
                        alt={member.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        style={{
                          objectPosition: member.imagePosition || 'center top',
                          imageRendering: '-webkit-optimize-contrast',
                          filter: 'contrast(1.05) brightness(1.02) saturate(1.05)',
                          backfaceVisibility: 'hidden',
                          transform: 'translateZ(0)',
                        }}
                        loading="eager"
                      />

                      {/* Smooth dark vignette / bottom soften gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-surface/80 via-transparent to-transparent pointer-events-none opacity-60 group-hover:opacity-30 transition-opacity duration-300" />

                      {/* Sleek "Click to view full photo" hover overlay */}
                      <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none backdrop-blur-[2px]">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/90 border border-signal/50 text-signal text-xs font-mono font-medium shadow-2xl backdrop-blur-md transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>View Full Photo</span>
                        </span>
                      </div>
                    </>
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

      {/* Interactive Full-Image Lightbox Modal */}
      <AnimatePresence>
        {activePhotoMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col justify-between items-center p-4 sm:p-6 md:p-8 select-none"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setActivePhotoMember(null);
                setIsZoomed(false);
              }
            }}
          >
            {/* Top Bar: Member Info & Controls */}
            <div className="w-full max-w-5xl flex items-center justify-between z-10 py-2 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border ${
                    activePhotoMember.role === 'Team Lead'
                      ? 'bg-signal/15 text-signal border-signal/40'
                      : 'bg-surface-2 text-text border-line'
                  }`}
                >
                  {activePhotoMember.role}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-text tracking-tight">
                  {activePhotoMember.name}
                </h2>
                <span className="hidden sm:inline-block font-mono text-xs text-muted">
                  ({activeIndex + 1} of {CORE_TEAM_MEMBERS.length})
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {/* Zoom Toggle */}
                <button
                  type="button"
                  onClick={() => setIsZoomed(!isZoomed)}
                  className={`p-2 rounded-xl border transition-colors ${
                    isZoomed
                      ? 'bg-signal/20 text-signal border-signal/50'
                      : 'bg-surface border-line text-muted hover:text-text hover:bg-surface-2'
                  }`}
                  title={isZoomed ? 'Zoom Out' : 'Zoom In'}
                >
                  {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                </button>

                {/* Open Original in New Tab */}
                {activePhotoMember.image && (
                  <a
                    href={activePhotoMember.image}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-surface border border-line text-muted hover:text-text hover:bg-surface-2 transition-colors"
                    title="Open original resolution image"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => {
                    setActivePhotoMember(null);
                    setIsZoomed(false);
                  }}
                  className="p-2 rounded-xl bg-surface border border-line text-muted hover:text-text hover:border-signal/50 hover:text-signal transition-colors ml-2"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Central Stage: Full Uncropped Image Viewport */}
            <div className="relative w-full max-w-5xl flex-1 flex items-center justify-center my-4 overflow-hidden">
              {/* Previous Member Button */}
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 z-20 p-2.5 sm:p-3 rounded-full bg-surface/80 border border-line text-text hover:border-signal hover:text-signal shadow-2xl backdrop-blur-md transition-all hover:scale-110"
                title="Previous Member (← Arrow)"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Full Uncropped High-Definition Photo Container */}
              <motion.div
                key={activePhotoMember.id}
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="relative max-h-[72vh] max-w-full flex items-center justify-center"
              >
                {activePhotoMember.image ? (
                  <img
                    src={activePhotoMember.image}
                    alt={activePhotoMember.name}
                    className={`max-h-[72vh] max-w-full w-auto object-contain rounded-2xl border border-line shadow-2xl transition-transform duration-300 ${
                      isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'
                    }`}
                    style={{
                      imageRendering: '-webkit-optimize-contrast',
                      filter: 'contrast(1.05) brightness(1.02) saturate(1.05)',
                    }}
                    onClick={() => setIsZoomed(!isZoomed)}
                  />
                ) : (
                  <div className="w-64 h-64 rounded-2xl bg-surface border border-line flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold font-mono text-signal">
                      {activePhotoMember.initials}
                    </span>
                    <span className="text-xs text-muted font-mono mt-2">
                      {activePhotoMember.name}
                    </span>
                  </div>
                )}
              </motion.div>

              {/* Next Member Button */}
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 sm:right-4 z-20 p-2.5 sm:p-3 rounded-full bg-surface/80 border border-line text-text hover:border-signal hover:text-signal shadow-2xl backdrop-blur-md transition-all hover:scale-110"
                title="Next Member (→ Arrow)"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Bottom Bar: Affiliation & Keyboard Shortcuts */}
            <div className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between text-xs text-muted font-mono py-2 border-t border-white/10 pt-3 gap-2 text-center sm:text-left">
              <span>
                AVN Institute of Engineering & Technology • CSE (AI&ML) Major Project
              </span>
              <span className="text-[11px] text-muted/80">
                Press <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line text-text">Esc</kbd> to close • <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line text-text">←</kbd> <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line text-text">→</kbd> to browse
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Site Footer */}
      <Footer />

    </div>
  );
}
