import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Dashboard from '@/components/landing/Dashboard';
import Features from '@/components/landing/Features';
import Agents from '@/components/landing/Agents';
import Workflow from '@/components/landing/Workflow';
import DashboardPreview from '@/components/landing/DashboardPreview';
import { RoleCapabilities } from '@/components/landing/RoleCapabilities';
import Stats from '@/components/landing/Stats';
import CTA from '@/components/landing/CTA';
import Footer from '@/components/landing/Footer';

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#0B0F19] text-[#94A3B8] overflow-x-hidden selection:bg-indigo-600 selection:text-white">
      {/* Aurora Ambient Mesh Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[20%] left-[20%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-[40%] right-[10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-[70%] left-[10%] w-[550px] h-[550px] bg-indigo-600/10 rounded-full blur-[140px]" />
      </div>

      {/* Floating Header Navbar */}
      <Navbar />

      {/* Hero Section */}
      <Hero />

      {/* Hero Interactive Dashboard Mockup */}
      <Dashboard />

      {/* Core Features Cards */}
      <Features />

      {/* Autonomous AI Agents Grid */}
      <Agents />

      {/* End-to-End Workflow Timeline */}
      <Workflow />

      {/* Interactive Dashboard Workspace Preview */}
      <DashboardPreview />

      {/* Role-Based Capabilities Matrix */}
      <RoleCapabilities />

      {/* Key Metric Statistics */}
      <Stats />

      {/* Call to Action Container */}
      <CTA />

      {/* Site Footer */}
      <Footer />
    </div>
  );
}
