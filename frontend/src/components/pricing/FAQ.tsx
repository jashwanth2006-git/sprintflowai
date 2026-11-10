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
        <div className="inline-block mb-3">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            <span className="text-signal font-bold">03</span> — FREQUENTLY ASKED QUESTIONS
          </span>
        </div>
        <h2 className="font-bold text-3xl sm:text-5xl text-text tracking-tight leading-tight">
          Got questions? <span className="text-signal">We have answers.</span>
        </h2>
        <p className="mt-4 text-muted text-base sm:text-lg">
          Everything you need to know about SprintFlow AI subscriptions, agents, and security.
        </p>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen
                  ? 'border-signal/50 bg-surface-2 shadow-lg shadow-signal/5'
                  : 'border-line bg-surface hover:border-line/80'
              }`}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="font-semibold text-base sm:text-lg text-text">
                  {faq.question}
                </span>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-200 ${
                    isOpen ? 'bg-signal/20 text-signal rotate-180' : 'bg-surface-2 text-muted'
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
                    <div className="px-5 sm:px-6 pb-6 text-muted text-xs sm:text-sm leading-relaxed border-t border-line pt-4">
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
