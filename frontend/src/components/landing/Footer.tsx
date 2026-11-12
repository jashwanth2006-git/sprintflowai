'use client';

import Link from 'next/link';

export default function Footer() {
  const footerSections = [
    {
      title: 'Product',
      links: [
        { label: 'Agent Mesh', href: '#mesh' },
        { label: 'Live Console', href: '#hero' },
        { label: 'Capacity Balancer', href: '#mesh' },
        { label: 'Sprint Lifecycle', href: '#lifecycle' },
        { label: 'Pricing', href: '/pricing' },
      ],
    },
    {
      title: 'The Agents',
      links: [
        { label: 'Product Owner Agent', href: '#agents' },
        { label: 'Scrum Master Agent', href: '#agents' },
        { label: 'QA Engineer Agent', href: '#agents' },
        { label: 'Meeting Agent', href: '#agents' },
        { label: 'Knowledge Agent', href: '#agents' },
        { label: 'Risk Radar Agent', href: '#agents' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Documentation', href: '#' },
        { label: 'API Reference', href: '#' },
        { label: 'Gherkin Syntax Spec', href: '#' },
        { label: 'Playwright Generator', href: '#' },
        { label: 'SOC 2 Compliance', href: '#' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Team', href: '/team' },
        { label: 'Careers', href: '#' },
        { label: 'Enterprise Contact', href: 'mailto:contact@sprintflowai.site' },
        { label: 'Privacy Policy', href: '#' },
        { label: 'Terms of Service', href: '#' },
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-surface relative overflow-hidden text-muted text-xs">
      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-12 pb-16 border-b border-line">
          {/* Brand Info & System Status */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded bg-signal text-signal-ink flex items-center justify-center font-mono font-black text-xs">
                SF
              </div>
              <span className="font-semibold text-base tracking-tight text-text">
                SprintFlow <span className="font-mono text-xs text-muted font-normal">AI</span>
              </span>
            </Link>

            <p className="text-muted leading-relaxed max-w-sm">
              Autonomous Agile project management mesh. Six specialized AI agents orchestrating backlog refinement, sprint planning, QA scenarios, and delivery radar.
            </p>

            {/* Live Operational Status */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-line bg-surface-2 font-mono text-[11px] text-text">
              <span className="w-2 h-2 rounded-full bg-ok animate-pulse" />
              <span>All 6 agent nodes operational · 99.9% uptime</span>
            </div>
          </div>

          {/* 4 Link Columns */}
          <div className="md:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {footerSections.map((col, idx) => (
              <div key={idx} className="space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-text font-semibold">
                  {col.title}
                </div>
                <ul className="space-y-2">
                  {col.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      {link.href.startsWith('/') ? (
                        <Link
                          href={link.href}
                          prefetch={true}
                          className="text-muted hover:text-text transition-colors block py-0.5 cursor-pointer"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="text-muted hover:text-text transition-colors block py-0.5"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar: Copyright & Legal */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-muted">
          <div>
            &copy; {new Date().getFullYear()} SprintFlow AI Technologies Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-text transition-colors">Privacy</a>
            <span>·</span>
            <a href="#" className="hover:text-text transition-colors">Terms</a>
            <span>·</span>
            <a href="#" className="hover:text-text transition-colors">Security</a>
            <span>·</span>
            <a href="#" className="hover:text-text transition-colors">SOC 2 Type II</a>
          </div>
        </div>
      </div>

      {/* Massive cropped faded background wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-10 left-1/2 -translate-x-1/2 font-mono font-black text-[12vw] tracking-tighter text-text/[0.02] whitespace-nowrap leading-none"
      >
        SPRINTFLOW AI
      </div>
    </footer>
  );
}
