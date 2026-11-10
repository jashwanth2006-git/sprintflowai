'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { HERO_CONTENT } from '@/lib/landing-content';
import { HeroConsole } from './HeroConsole';
import { fadeUp, staggerContainer } from '@/lib/motion';

export function Hero() {
  return (
    <section className="relative pt-28 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-grid-faint">
      {/* Radial fade mask over faint grid */}
      <div className="absolute inset-0 pointer-events-none -z-10 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,#0A0A0B_75%)] bg-[#0A0A0B]/40" />

      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column (5/12 on desktop) */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="lg:col-span-5 text-left"
          >
            {/* Live Eyebrow Badge */}
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#26262A] bg-[#121214] font-mono text-xs text-[#8A8A93] mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#C6FF3D] animate-ping" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF3D] -ml-3.5" />
              <span>{HERO_CONTENT.eyebrow}</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-[#EDEDEF] leading-[1.08]"
            >
              Describe the feature.{' '}
              <span className="text-[#C6FF3D] block sm:inline">
                Your agents plan the sprint.
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="mt-6 text-[#8A8A93] text-base sm:text-lg leading-relaxed font-normal max-w-xl"
            >
              {HERO_CONTENT.sub}
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <Link href="/register" className="w-full sm:w-auto">
                <button
                  type="button"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#C6FF3D] text-[#0A0A0B] font-bold text-sm tracking-wide hover:bg-[#b5f524] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#C6FF3D]/10"
                >
                  <span>{HERO_CONTENT.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>

              <a
                href="#agents"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#8A8A93] hover:text-[#EDEDEF] transition-colors py-2 px-1"
              >
                <span>{HERO_CONTENT.secondaryCta}</span>
              </a>
            </motion.div>

            {/* Trust Metrics Row */}
            <motion.div
              variants={fadeUp}
              className="mt-10 pt-6 border-t border-[#26262A] flex items-center gap-2 sm:gap-3 font-mono text-xs text-[#8A8A93]"
            >
              {HERO_CONTENT.trustRow.map((item, idx) => (
                <React.Fragment key={item}>
                  <span>{item}</span>
                  {idx < HERO_CONTENT.trustRow.length - 1 && (
                    <span className="text-[#26262A]">·</span>
                  )}
                </React.Fragment>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Column (7/12 on desktop): Live Agent Console */}
          <div className="lg:col-span-7">
            <HeroConsole />
          </div>

        </div>
      </div>
    </section>
  );
}

export default Hero;

