import * as React from 'react';

interface SectionLabelProps {
  number: string;
  label: string;
  className?: string;
}

export function SectionLabel({ number, label, className = '' }: SectionLabelProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#8A8A93] select-none ${className}`}
    >
      <span className="text-[#C6FF3D] font-bold">{number}</span>
      <span className="text-[#26262A]">—</span>
      <span>{label}</span>
    </div>
  );
}

export default SectionLabel;


