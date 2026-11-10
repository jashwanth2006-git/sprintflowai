'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Terminal, ArrowRight, CornerDownLeft } from 'lucide-react';
import { HERO_CONTENT } from '@/lib/landing-content';

export function HeroConsole() {
  const [typedText, setTypedText] = React.useState('');
  const [activeLogIndex, setActiveLogIndex] = React.useState(0);
  const [isTypingDone, setIsTypingDone] = React.useState(false);
  const [userCustomInput, setUserCustomInput] = React.useState('');
  const [featureTitle, setFeatureTitle] = React.useState(HERO_CONTENT.defaultPrompt);
  const [userInteracted, setUserInteracted] = React.useState(false);
  const [loopCount, setLoopCount] = React.useState(0);

  // 3D Tilt State
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || window.innerWidth < 1024) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setTilt({
      x: ((y - centerY) / centerY) * -3, // max 3 deg
      y: ((x - centerX) / centerX) * 3,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Typing effect sequence
  React.useEffect(() => {
    // Check prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedText(featureTitle);
      setIsTypingDone(true);
      setActiveLogIndex(HERO_CONTENT.simulationLogs.length);
      return;
    }

    setTypedText('');
    setIsTypingDone(false);
    setActiveLogIndex(0);

    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= featureTitle.length) {
        setTypedText(featureTitle.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setIsTypingDone(true);
      }
    }, 38);

    return () => clearInterval(typingInterval);
  }, [featureTitle, loopCount]);

  // Streaming log lines
  React.useEffect(() => {
    if (!isTypingDone) return;

    if (activeLogIndex < HERO_CONTENT.simulationLogs.length) {
      const logTimer = setTimeout(() => {
        setActiveLogIndex((prev) => prev + 1);
      }, 350);
      return () => clearTimeout(logTimer);
    }
  }, [isTypingDone, activeLogIndex]);

  // Auto-loop if no user interaction after completion
  React.useEffect(() => {
    if (userInteracted) return;
    if (activeLogIndex >= HERO_CONTENT.simulationLogs.length) {
      const loopTimer = setTimeout(() => {
        setLoopCount((prev) => prev + 1);
      }, 10000);
      return () => clearTimeout(loopTimer);
    }
  }, [activeLogIndex, userInteracted]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userCustomInput.trim()) return;
    setUserInteracted(true);
    setFeatureTitle(userCustomInput.trim());
    setUserCustomInput('');
  };

  const handleReplay = () => {
    setUserInteracted(false);
    setLoopCount((prev) => prev + 1);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className="relative w-full max-w-2xl mx-auto rounded-2xl glass-panel-glow border border-[#26262A] shadow-2xl p-4 sm:p-6 text-left select-none"
    >
      {/* Soft Signal Backlight Glow (8% opacity) */}
      <div className="pointer-events-none absolute -inset-4 bg-[#C6FF3D]/[0.06] rounded-3xl blur-2xl -z-10" />

      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#26262A]">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#F87171]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          <span className="font-mono text-xs text-[#8A8A93] ml-2 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-[#C6FF3D]" />
            sprintflow-agent-mesh // live terminal
          </span>
        </div>

        <button
          onClick={handleReplay}
          aria-label="Replay simulation"
          className="flex items-center gap-1 font-mono text-[11px] text-[#8A8A93] hover:text-[#C6FF3D] transition-colors p-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Replay</span>
        </button>
      </div>

      {/* Interactive Prompt Input */}
      <form onSubmit={handleManualSubmit} className="relative mb-4">
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#0A0A0B] border border-[#26262A] focus-within:border-[#C6FF3D]/50 transition-colors">
          <span className="font-mono text-xs text-[#C6FF3D] font-bold">&gt;</span>
          <input
            type="text"
            value={userCustomInput ? userCustomInput : typedText}
            onChange={(e) => {
              setUserInteracted(true);
              setUserCustomInput(e.target.value);
            }}
            placeholder="Type any feature idea & hit Enter…"
            className="w-full bg-transparent font-mono text-xs text-[#EDEDEF] placeholder-[#8A8A93] focus:outline-none"
          />
          {userCustomInput ? (
            <button
              type="submit"
              className="p-1 rounded bg-[#C6FF3D] text-[#0A0A0B] hover:opacity-90 shrink-0"
            >
              <CornerDownLeft className="w-3 h-3" />
            </button>
          ) : (
            <span className="font-mono text-[10px] text-[#8A8A93] shrink-0 hidden sm:inline">
              interactive simulation
            </span>
          )}
        </div>
      </form>

      {/* Streaming Agent Logs */}
      <div
        aria-live="polite"
        className="font-mono text-xs space-y-1.5 min-h-[148px] bg-[#0A0A0B]/60 rounded-xl p-3 border border-[#26262A]/60"
      >
        {HERO_CONTENT.simulationLogs.slice(0, activeLogIndex).map((log, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-start gap-2"
          >
            <span
              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
              style={{ backgroundColor: log.color }}
            />
            <span className="text-[#8A8A93] font-bold shrink-0 min-w-[75px]">
              [{log.agent}]
            </span>
            <span className="text-[#EDEDEF]">{log.text}</span>
          </motion.div>
        ))}

        {isTypingDone && activeLogIndex < HERO_CONTENT.simulationLogs.length && (
          <div className="flex items-center gap-2 text-[#8A8A93] text-[11px] pt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF3D] animate-ping" />
            <span>Agents synthesizing dependencies...</span>
          </div>
        )}
      </div>

      {/* Generated Story Cards (Appear when logs complete) */}
      <div className="mt-4 pt-4 border-t border-[#26262A]">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#8A8A93]">
            GENERATED SPRINT TICKETS
          </span>
          <span className="font-mono text-[10px] text-[#34D399]">READY FOR ESTIMATION</span>
        </div>

        <div className="space-y-1.5">
          <AnimatePresence>
            {activeLogIndex >= 4 &&
              HERO_CONTENT.simulationStories.map((story, i) => (
                <motion.div
                  key={story.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#121214] border border-[#26262A] text-xs font-mono"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[#7DD3FC] px-1 py-0.5 rounded bg-[#7DD3FC]/10 text-[10px] font-bold shrink-0">
                      {story.id}
                    </span>
                    <span className="text-[#EDEDEF] truncate font-sans font-medium text-xs">
                      {story.title}
                    </span>
                  </div>
                  <span className="text-[#C6FF3D] font-bold text-[10px] shrink-0 ml-2">
                    {story.points}
                  </span>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

