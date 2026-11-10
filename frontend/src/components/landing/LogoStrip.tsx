'use client';

import * as React from 'react';
import { PARTNER_LOGOS } from '@/lib/landing-content';

export function LogoStrip() {
  return (
    <section className="py-12 border-y border-[#26262A] bg-[#0A0A0B]/80 overflow-hidden select-none">
      <div className="max-w-6xl mx-auto px-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-[#8A8A93]">
          TRUSTED BY MODERN ENGINEERING SQUADS
        </span>
        <span className="font-mono text-xs text-[#C6FF3D]">
          OVER 500+ AUTONOMOUS RELEASES SHIPPED
        </span>
      </div>

      <div className="relative w-full overflow-hidden mask-fade-edges">
        <div className="animate-marquee flex items-center gap-10 sm:gap-16">
          {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((partner, idx) => (
            <div
              key={`${partner.name}-${idx}`}
              className="flex items-center gap-2.5 opacity-40 hover:opacity-100 transition-opacity duration-200 cursor-default"
            >
              {/* Minimalist Geometric Monogram SVG Placeholder */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
                <rect x="2" y="2" width="20" height="20" rx="4" stroke="#EDEDEF" strokeWidth="1.5" />
                <path d="M7 12L12 7L17 12L12 17L7 12Z" stroke="#EDEDEF" strokeWidth="1.5" />
              </svg>
              <span className="font-mono text-xs font-bold tracking-widest text-[#EDEDEF]">
                {partner.placeholder}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LogoStrip;


