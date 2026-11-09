'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'Can I change plans anytime?',
      answer:
        'Yes, you can upgrade, downgrade, or switch between monthly and yearly billing at any time from your Workspace Settings. Prorated credits will automatically apply to your account balance.',
    },
    {
      question: 'Do you offer student discounts?',
      answer:
        'Yes! We offer a 50% discount for students, educators, and accredited educational institutions. Contact our support team with your .edu email address to claim your discount.',
    },
    {
      question: 'Can I cancel anytime?',
      answer:
        'Absolutely. You can cancel your subscription at any point with zero cancellation fees. Your workspace will remain active until the end of your current billing period.',
    },
    {
      question: 'Is there a free trial?',
      answer:
        'Yes, all paid plans come with a 14-day free trial with full access to Product Owner, Scrum Master, and QA AI Agents. No credit card is required to sign up.',
    },
    {
      question: 'What payment methods do you support?',
      answer:
        'We accept all major credit cards (Visa, Mastercard, American Express), UPI, Netbanking, PayPal, and Apple Pay. Enterprise customers can also request invoicing via wire transfer.',
    },
  ];

  return (
    <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
      
      {/* FAQ Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-950/40 text-indigo-300 text-xs font-mono mb-4">
          <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
          <span>FREQUENTLY ASKED QUESTIONS</span>
        </div>
        <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight">
          Got <span className="text-gradient">Questions?</span> We have Answers.
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg">
          Everything you need to know about SprintFlow AI subscriptions and features.
        </p>
      </div>

      {/* Accordion List */}
      <div className="space-y-4">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className={`rounded-2xl glass-panel border transition-all duration-300 overflow-hidden ${
                isOpen
                  ? 'border-indigo-500/50 bg-slate-900/90 shadow-lg shadow-indigo-950/50'
                  : 'border-white/10 bg-[#0F172A]/60 hover:border-white/20'
              }`}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4"
              >
                <span className="font-heading font-bold text-base sm:text-lg text-white">
                  {faq.question}
                </span>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${
                    isOpen ? 'bg-indigo-500/20 text-indigo-400 rotate-180' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-5 sm:px-6 pb-6 pt-0 text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-white/[0.06] mt-1 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

    </section>
  );
}
