'use client';

import { motion } from 'framer-motion';

export default function Stats() {
  const statList = [
    { value: '99.9%', label: 'Platform Uptime SLA', desc: 'Enterprise reliability' },
    { value: '10x', label: 'Faster Sprint Planning', desc: 'From hours to minutes' },
    { value: '95%', label: 'Prediction Accuracy', desc: 'Slippage & risk forecasting' },
    { value: '500+', label: 'Projects Managed', desc: 'Across global engineering teams' },
  ];

  return (
    <section className="py-20 bg-[#0B0F19]/90 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {statList.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center group"
            >
              <div className="font-heading font-extrabold text-4xl sm:text-6xl text-gradient tracking-tight">
                {stat.value}
              </div>
              <div className="font-heading font-bold text-base sm:text-lg text-white mt-2 group-hover:text-indigo-300 transition-colors">
                {stat.label}
              </div>
              <div className="text-xs text-slate-400 mt-1 font-normal">
                {stat.desc}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
