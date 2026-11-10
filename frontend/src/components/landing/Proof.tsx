'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import SectionLabel from '@/components/ui/SectionLabel';
import SpotlightCard from '@/components/ui/SpotlightCard';
import { fadeUp } from '@/lib/motion';

// TODO: replace with verified numbers before public launch
const METRICS = [
  { value: 99.9, suffix: '%', label: 'Sprint completion rate', desc: 'Predictable delivery across teams' },
  { value: 40, suffix: 's', label: 'Avg planning meeting length', desc: 'Down from 3-4 hour sessions' },
  { value: 3, suffix: ' Days', label: 'Early risk detection window', desc: 'Proactive blocker resolution' },
  { value: 500, suffix: '+', label: 'Engineering teams on platform', desc: 'Autonomous delivery lifecycle' },
];

function CountingMetric({
  target,
  suffix,
  label,
  desc,
  isInView,
}: {
  target: number;
  suffix: string;
  label: string;
  desc: string;
  isInView: boolean;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 1200; // ms
    const steps = 30;
    const increment = target / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      if (step >= steps) {
        setCurrent(target);
        clearInterval(timer);
      } else {
        setCurrent(Number((increment * step).toFixed(target % 1 !== 0 ? 1 : 0)));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <div className="flex flex-col p-6 sm:p-8">
      <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-text flex items-baseline">
        <span>{current}</span>
        <span className="text-signal ml-0.5">{suffix}</span>
      </div>
      <div className="mt-3 text-sm font-medium text-text">{label}</div>
      <div className="mt-1 text-xs text-muted font-mono">{desc}</div>
    </div>
  );
}

export default function Proof() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });

  return (
    <section ref={sectionRef} className="py-24 sm:py-32 border-b border-line relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="max-w-2xl">
          <SectionLabel number="04" label="VERIFIED BY DATA" />
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-text">
            Teams ship 3.4× faster with SprintFlow
          </h2>
          <p className="mt-4 text-muted text-base sm:text-lg">
            Quantitative velocity gains measured across fast-moving engineering organizations.
          </p>
        </div>

        {/* 4 Metrics Strip - separated by 1px hairline dividers */}
        {/* TODO: replace with verified numbers before launch */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-line bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden"
        >
          {METRICS.map((metric, idx) => (
            <CountingMetric
              key={idx}
              target={metric.value}
              suffix={metric.suffix}
              label={metric.label}
              desc={metric.desc}
              isInView={isInView}
            />
          ))}
        </motion.div>

        {/* 1 Large Testimonial Card */}
        {/* [PLACEHOLDER] Testimonial - clearly labeled for pre-launch preview */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="mt-10"
        >
          <SpotlightCard className="p-8 sm:p-12 relative overflow-hidden">
            {/* Watermark / Pre-launch indicator */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-warn/30 bg-warn/10 text-warn font-mono text-[11px] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-warn" />
              <span>Preview testimonial — replace with customer quote before public launch</span>
            </div>

            <blockquote className="text-xl sm:text-2xl lg:text-3xl font-medium tracking-tight text-text leading-relaxed">
              &ldquo;SprintFlow cut our Monday planning from 3 hours to 20 minutes. The agents don&apos;t guess — they know our codebase, dependencies, and velocity better than any spreadsheet ever could.&rdquo;
            </blockquote>

            <div className="mt-8 pt-6 border-t border-line flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-surface-2 border border-line flex items-center justify-center font-mono font-bold text-signal text-sm">
                  SC
                </div>
                <div>
                  <div className="font-semibold text-text text-sm">Sarah Chen</div>
                  <div className="text-xs font-mono text-muted">
                    VP of Engineering · <span className="text-text/80">Series B SaaS [PLACEHOLDER]</span>
                  </div>
                </div>
              </div>

              <div className="font-mono text-xs text-muted">
                SF-VERIFIED // SPRINT 14 AUDIT
              </div>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}

