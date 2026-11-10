import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import LogoStrip from '@/components/landing/LogoStrip';
import BentoGrid from '@/components/landing/BentoGrid';
import Lifecycle from '@/components/landing/Lifecycle';
import RoleShowcase from '@/components/landing/RoleShowcase';
import Proof from '@/components/landing/Proof';
import FinalCta from '@/components/landing/FinalCta';
import Footer from '@/components/landing/Footer';

export default function Home() {
  return (
    <div className="relative min-h-screen bg-ink text-text selection:bg-signal selection:text-signal-ink overflow-x-hidden">
      {/* 1px Faint Grid Overlay across the entire landing page */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-grid-faint opacity-60" />

      {/* [01] Floating Pill Navbar */}
      <Navbar />

      <main className="relative">
        {/* [02] Hero with Live Agent Console */}
        <Hero />

        {/* [03] Infinite Logo Strip */}
        <LogoStrip />

        {/* [04] Bento Grid: The Agent Mesh (6 agents & 6 interactive visuals) */}
        <BentoGrid />

        {/* [05] Scroll-Driven Sprint Lifecycle (Idea to Insight) */}
        <Lifecycle />

        {/* [06] Role Showcase: Interactive Sprint Cockpit */}
        <RoleShowcase />

        {/* [07] Data-Driven Proof: 4 Counting Metrics & Customer Quote */}
        <Proof />

        {/* [08] Final Interactive Feature Input CTA */}
        <FinalCta />
      </main>

      {/* Footer with Operational Status & Link Directory */}
      <Footer />
    </div>
  );
}
