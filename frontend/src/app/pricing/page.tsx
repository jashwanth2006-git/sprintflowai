'use client';

import { useState } from 'react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PricingHero from '@/components/pricing/PricingHero';
import BillingToggle from '@/components/pricing/BillingToggle';
import PricingCards from '@/components/pricing/PricingCards';
import ComparisonTable from '@/components/pricing/ComparisonTable';
import FAQ from '@/components/pricing/FAQ';
import CTA from '@/components/pricing/CTA';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="relative min-h-screen bg-[#0B0F19] text-[#94A3B8] overflow-x-hidden selection:bg-indigo-600 selection:text-white font-sans">
      
      {/* Background Aurora Orbs & Grid Mesh Overlay */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-tr from-blue-600/30 via-indigo-600/30 to-purple-600/30 rounded-full blur-[140px] opacity-70 animate-pulse-glow" />
        <div className="absolute top-[35%] right-[5%] w-[450px] h-[450px] bg-cyan-500/15 rounded-full blur-[120px]" />
        <div className="absolute top-[65%] left-[5%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[130px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-80" />
      </div>

      {/* Floating Header Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="pt-28 pb-16">
        {/* Section 1: Hero */}
        <PricingHero />

        {/* Section 2: Billing Toggle */}
        <BillingToggle billingCycle={billingCycle} onChange={setBillingCycle} />

        {/* Section 3: 4 Premium Glass Cards */}
        <PricingCards billingCycle={billingCycle} />

        {/* Section 4: Detailed Feature Comparison Matrix */}
        <ComparisonTable />

        {/* Section 5: Accordion FAQ Section */}
        <FAQ />

      </main>

      {/* Site Footer */}
      <Footer />

    </div>
  );
}
