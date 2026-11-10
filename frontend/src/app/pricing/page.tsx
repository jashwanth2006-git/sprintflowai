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
    <div className="relative min-h-screen bg-ink text-text selection:bg-signal selection:text-signal-ink overflow-x-hidden font-sans">
      
      {/* 1px Faint Grid Overlay across the pricing page */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-grid-faint opacity-60" />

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
