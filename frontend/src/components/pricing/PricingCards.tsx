'use client';

import { motion } from 'framer-motion';
import { Check, Sparkles, Zap, Shield, Crown, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface PricingCardsProps {
  billingCycle: 'monthly' | 'yearly';
}

export default function PricingCards({ billingCycle }: PricingCardsProps) {
  const plans = [
    {
      name: 'Starter',
      description: 'Ideal for small teams & indie hackers starting with AI Agile.',
      price: 'Free',
      period: 'forever',
      buttonText: 'Get Started',
      buttonVariant: 'outline' as const,
      buttonHref: '/register',
      isPopular: false,
      badge: null,
      color: 'indigo',
      accentBorder: 'border-white/10 hover:border-slate-600',
      features: [
        '1 Workspace',
        'Up to 5 Members',
        'Basic Kanban Board',
        'Sprint Planning & Tasks',
        'Task Management',
        'Basic Analytics',
        'AI Assistant (50 prompts/mo)',
        'Community Support',
      ],
    },
    {
      name: 'Pro',
      description: 'For growing teams requiring full AI Product Owner & Scrum Master capabilities.',
      price: billingCycle === 'monthly' ? '₹299' : '₹2,999',
      period: billingCycle === 'monthly' ? '/month' : '/year',
      buttonText: 'Start Pro Trial',
      buttonVariant: 'default' as const,
      buttonHref: '/register?plan=pro',
      isPopular: true,
      badge: 'MOST POPULAR',
      color: 'indigo',
      accentBorder: 'border-indigo-500/70 shadow-2xl shadow-indigo-600/35 ring-1 ring-indigo-500/50',
      features: [
        'Unlimited Projects & Members',
        'Advanced Sprint Planning',
        'AI Product Owner Agent',
        'AI Scrum Master Agent',
        'Daily Standup Summaries',
        'Velocity & Burndown Charts',
        'GitHub & Slack Integrations',
        'Jira Import Tool',
        '10,000 AI Credits / month',
        'Priority Support',
      ],
    },
    {
      name: 'Business',
      description: 'For scaling engineering orgs needing QA, Risk & Knowledge RAG AI Agents.',
      price: billingCycle === 'monthly' ? '₹799' : '₹7,999',
      period: billingCycle === 'monthly' ? '/month' : '/year',
      buttonText: 'Upgrade Now',
      buttonVariant: 'outline' as const,
      buttonHref: '/register?plan=business',
      isPopular: false,
      badge: null,
      color: 'emerald',
      accentBorder: 'border-emerald-500/40 hover:border-emerald-500/80 shadow-xl shadow-emerald-950/40',
      features: [
        'Everything in Pro',
        'AI QA Test Suite Agent',
        'AI Risk Score & Slippage Agent',
        'Knowledge Base RAG Search',
        'Predictive Sprint Analytics',
        'Custom Roles & Permissions',
        'Full REST & GraphQL API',
        'Audit Logs & History',
        'Unlimited AI Credits',
        '24×7 Priority Support',
      ],
    },
    {
      name: 'Enterprise',
      description: 'For enterprise organizations demanding private models, SSO & custom deployment.',
      price: 'Custom',
      period: '',
      buttonText: 'Contact Sales',
      buttonVariant: 'outline' as const,
      buttonHref: '/contact',
      isPopular: false,
      badge: null,
      color: 'purple',
      accentBorder: 'border-purple-500/40 hover:border-purple-500/80 shadow-xl shadow-purple-950/40',
      features: [
        'Everything in Business',
        'Private Dedicated AI Models',
        'SSO (SAML 2.0 & OIDC)',
        'Enterprise Security & SOC2',
        'Dedicated Success Manager',
        'White Label Workspace',
        'Custom Agent Fine-Tuning',
        'Custom Integrations',
        '99.99% Uptime SLA',
        'On-Premise / VPC Deployment',
      ],
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4 sm:px-6 relative z-10 my-8 items-stretch">
      {plans.map((plan, index) => (
        <motion.div
          key={plan.name}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className={`relative rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 bg-surface border ${
            plan.isPopular
              ? 'border-signal/70 shadow-2xl shadow-signal/10 lg:-translate-y-2 z-20'
              : 'border-line hover:border-line/80 z-10'
          }`}
        >
          {/* Subtle Inner Glow Overlay for Popular Plan */}
          {plan.isPopular && (
            <div className="absolute top-0 left-0 right-0 h-40 bg-signal/[0.04] rounded-t-2xl pointer-events-none" />
          )}

          {/* Floating Most Popular Badge */}
          {plan.isPopular && (
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase bg-signal text-signal-ink shadow-sm">
                <span>●</span>
                <span>{plan.badge}</span>
              </span>
            </div>
          )}

          <div className="relative z-10">
            {/* Header Title */}
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-xl text-text tracking-tight flex items-center gap-2">
                {plan.name === 'Enterprise' && <Crown className="w-4 h-4 text-warn" />}
                {plan.name === 'Pro' && <Zap className="w-4 h-4 text-signal" />}
                {plan.name === 'Business' && <Shield className="w-4 h-4 text-ok" />}
                {plan.name}
              </h3>
              {plan.name === 'Business' && (
                <span className="text-[10px] font-mono bg-surface-2 text-ok border border-line px-2 py-0.5 rounded">
                  ADVANCED
                </span>
              )}
              {plan.name === 'Enterprise' && (
                <span className="text-[10px] font-mono bg-surface-2 text-muted border border-line px-2 py-0.5 rounded">
                  ENTERPRISE
                </span>
              )}
            </div>

            <p className="text-xs text-muted min-h-[36px] font-normal leading-relaxed mb-6">
              {plan.description}
            </p>

            {/* Price Section */}
            <div className="mb-6 pb-6 border-b border-line">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono font-bold text-3xl sm:text-4xl text-text tracking-tight">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-xs font-mono text-muted">{plan.period}</span>
                )}
              </div>
            </div>

            {/* Features List */}
            <div className="space-y-2.5 mb-8">
              <span className="text-[11px] font-bold font-mono text-muted uppercase tracking-wider block mb-3">
                Features Included:
              </span>
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2.5 text-xs text-text/80">
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                      plan.isPopular
                        ? 'bg-signal/20 text-signal border border-signal/40'
                        : 'bg-surface-2 text-muted border border-line'
                    }`}
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                  <span className="leading-snug">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-line mt-auto relative z-10">
            <Link href={plan.buttonHref} prefetch={true} className="w-full block">
              <Button
                size="lg"
                className={`w-full font-semibold text-xs font-mono rounded-xl py-5 transition-all duration-200 group cursor-pointer ${
                  plan.isPopular
                    ? 'bg-signal text-signal-ink hover:brightness-105 shadow-md shadow-signal/20'
                    : 'bg-surface-2 border border-line text-text hover:bg-surface'
                }`}
              >
                <span>{plan.buttonText}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
