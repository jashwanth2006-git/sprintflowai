'use client';

import { motion } from 'framer-motion';
import { Check, Minus, Sparkles } from 'lucide-react';

export default function ComparisonTable() {
  const features = [
    { name: 'Projects', starter: '1 Workspace', pro: 'Unlimited', business: 'Unlimited', enterprise: 'Unlimited' },
    { name: 'Users', starter: 'Up to 5', pro: 'Unlimited', business: 'Unlimited', enterprise: 'Unlimited' },
    { name: 'AI Agents', starter: 'Basic AI Assistant', pro: 'PO & Scrum Master', business: 'PO, Scrum, QA, Risk, RAG', enterprise: 'All + Custom Agents' },
    { name: 'Analytics', starter: 'Basic Reports', pro: 'Velocity & Burndown', business: 'Predictive Slippage AI', enterprise: 'Custom BI Analytics' },
    { name: 'API Access', starter: false, pro: 'Standard API', business: 'Full API Access', enterprise: 'Dedicated Private Endpoints' },
    { name: 'Integrations', starter: 'GitHub', pro: 'GitHub, Slack, Jira', business: 'All standard + Webhooks', enterprise: 'Custom Integrations' },
    { name: 'Storage', starter: '5 GB', pro: '100 GB', business: '1 TB', enterprise: 'Unlimited' },
    { name: 'AI Credits', starter: '50 prompts/mo', pro: '10,000 /mo', business: 'Unlimited', enterprise: 'Unlimited' },
    { name: 'Support', starter: 'Community', pro: 'Priority Email', business: '24×7 Priority Support', enterprise: 'Dedicated Manager' },
    { name: 'Security', starter: 'Standard SSL', pro: 'SOC2 Compliant', business: 'SOC2 + Audit Logs', enterprise: 'SOC2 + SAML SSO + On-Prem' },
    { name: 'Data Export', starter: 'CSV Only', pro: 'CSV & JSON', business: 'Automated S3 Export', enterprise: 'Custom ETL Pipeline' },
    { name: 'Custom Roles', starter: false, pro: false, business: true, enterprise: true },
    { name: 'Audit Logs', starter: false, pro: false, business: true, enterprise: true },
    { name: 'SSO (SAML/OIDC)', starter: false, pro: false, business: false, enterprise: true },
    { name: 'White Label', starter: false, pro: false, business: false, enterprise: true },
  ];

  const renderValue = (val: string | boolean) => {
    if (typeof val === 'boolean') {
      return val ? (
        <div className="flex justify-center">
          <div className="w-5 h-5 rounded bg-signal/15 text-signal border border-signal/30 flex items-center justify-center">
            <Check className="w-3 h-3 stroke-[3]" />
          </div>
        </div>
      ) : (
        <div className="flex justify-center">
          <Minus className="w-4 h-4 text-muted/50" />
        </div>
      );
    }
    return <span className="text-text font-medium">{val}</span>;
  };

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
      
      {/* Table Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-block mb-3">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            <span className="text-signal font-bold">02</span> — FEATURE MATRIX
          </span>
        </div>
        <h2 className="font-bold text-3xl sm:text-5xl text-text tracking-tight leading-tight">
          Compare all <span className="text-signal">plans & capabilities</span>
        </h2>
        <p className="mt-4 text-muted text-base sm:text-lg">
          Detailed breakdown of agent tools, workflow limits, and enterprise support.
        </p>
      </div>

      {/* Comparison Table Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="rounded-2xl border border-line bg-surface overflow-hidden shadow-xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[700px]">
            {/* Header Row */}
            <thead>
              <tr className="border-b border-line bg-surface-2 text-text font-semibold font-mono">
                <th className="p-5 sm:p-6 w-1/3 text-xs uppercase tracking-wider text-muted">Feature</th>
                <th className="p-5 sm:p-6 text-center text-text w-1/6">Starter</th>
                <th className="p-5 sm:p-6 text-center text-signal w-1/6 bg-signal/[0.04]">
                  Pro
                  <span className="block text-[10px] text-signal/80 font-normal uppercase">Popular</span>
                </th>
                <th className="p-5 sm:p-6 text-center text-text w-1/6">Business</th>
                <th className="p-5 sm:p-6 text-center text-text w-1/6">Enterprise</th>
              </tr>
            </thead>

            {/* Table Body Rows */}
            <tbody className="divide-y divide-line">
              {features.map((item, idx) => (
                <tr
                  key={item.name}
                  className={`hover:bg-surface-2/60 transition-colors ${
                    idx % 2 === 0 ? 'bg-surface-2/20' : 'bg-transparent'
                  }`}
                >
                  <td className="p-4 sm:p-5 font-medium text-text">{item.name}</td>
                  <td className="p-4 sm:p-5 text-center text-muted">{renderValue(item.starter)}</td>
                  <td className="p-4 sm:p-5 text-center bg-signal/[0.02] font-medium text-text">
                    {renderValue(item.pro)}
                  </td>
                  <td className="p-4 sm:p-5 text-center text-muted">{renderValue(item.business)}</td>
                  <td className="p-4 sm:p-5 text-center text-muted">{renderValue(item.enterprise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

    </section>
  );
}
