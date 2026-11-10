'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AGENTS } from '@/lib/landing-content';

interface Node {
  id: string;
  name: string;
  short: string;
  color: string;
  x: number;
  y: number;
}

const NODES: Node[] = [
  { id: 'po', name: 'Product Owner', short: 'PO', color: '#7DD3FC', x: 100, y: 80 },
  { id: 'sm', name: 'Scrum Master', short: 'SM', color: '#C4B5FD', x: 380, y: 80 },
  { id: 'qa', name: 'QA Engineer', short: 'QA', color: '#FCA5A5', x: 420, y: 220 },
  { id: 'meeting', name: 'Meeting Agent', short: 'MTG', color: '#FDE68A', x: 330, y: 310 },
  { id: 'risk', name: 'Risk Agent', short: 'RSK', color: '#FDBA74', x: 130, y: 310 },
];

const CENTER_NODE = {
  id: 'knowledge',
  name: 'Sprint Context (Knowledge Agent)',
  short: 'RAG',
  color: '#86EFAC',
  x: 240,
  y: 190,
};

export function AgentMeshVisual() {
  const [hoveredNode, setHoveredNode] = React.useState<string | null>(null);

  const activeAgent = hoveredNode ? AGENTS[hoveredNode] || AGENTS.knowledge : null;

  return (
    <div className="relative w-full h-[360px] flex items-center justify-center select-none overflow-hidden">
      {/* Dynamic Agent Capability Tooltip */}
      <AnimatePresence>
        {activeAgent && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-3 left-4 right-4 z-20 pointer-events-none p-3 rounded-xl bg-[#1A1A1D]/95 border border-[#26262A] shadow-xl backdrop-blur-md flex items-center justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: activeAgent.color }}
                />
                <span className="font-mono text-xs font-bold text-[#EDEDEF]">
                  {activeAgent.name}
                </span>
                <span className="font-mono text-[10px] text-[#8A8A93] uppercase">
                  · {activeAgent.role}
                </span>
              </div>
              <p className="text-[11px] text-[#8A8A93] mt-1 font-mono">
                {activeAgent.capabilities[0]}
              </p>
            </div>
            <span className="font-mono text-[10px] text-[#C6FF3D] border border-[#C6FF3D]/30 px-2 py-0.5 rounded-full bg-[#C6FF3D]/10 shrink-0">
              ACTIVE NODE
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <svg
        viewBox="0 0 480 380"
        className="w-full h-full max-w-[480px] max-h-[380px]"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Edges from Center to Each Node */}
        {NODES.map((node) => {
          const isEdgeActive =
            !hoveredNode || hoveredNode === node.id || hoveredNode === 'knowledge';
          return (
            <g key={`edge-${node.id}`}>
              <line
                x1={CENTER_NODE.x}
                y1={CENTER_NODE.y}
                x2={node.x}
                y2={node.y}
                stroke={isEdgeActive ? node.color : '#26262A'}
                strokeWidth={isEdgeActive ? 1.5 : 1}
                strokeDasharray="4 4"
                strokeOpacity={isEdgeActive ? 0.75 : 0.2}
                className="transition-all duration-300"
              />
              {/* Traveling Pulse Particle */}
              {isEdgeActive && (
                <circle r="2.5" fill={node.color}>
                  <animateMotion
                    path={`M ${CENTER_NODE.x} ${CENTER_NODE.y} L ${node.x} ${node.y}`}
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
            </g>
          );
        })}

        {/* Cross Edges between Neighbors for Mesh feel */}
        {[
          [NODES[0], NODES[1]],
          [NODES[1], NODES[2]],
          [NODES[2], NODES[3]],
          [NODES[3], NODES[4]],
          [NODES[4], NODES[0]],
        ].map(([n1, n2], idx) => {
          const isMeshActive =
            !hoveredNode || hoveredNode === n1.id || hoveredNode === n2.id;
          return (
            <line
              key={`mesh-${idx}`}
              x1={n1.x}
              y1={n1.y}
              x2={n2.x}
              y2={n2.y}
              stroke="#26262A"
              strokeWidth="1"
              strokeOpacity={isMeshActive ? 0.4 : 0.15}
            />
          );
        })}

        {/* Peripheral Agent Nodes */}
        {NODES.map((node) => {
          const isHovered = hoveredNode === node.id;
          const isDimmed = hoveredNode && hoveredNode !== node.id && hoveredNode !== 'knowledge';

          return (
            <g
              key={node.id}
              className="cursor-pointer transition-opacity duration-300"
              opacity={isDimmed ? 0.35 : 1}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
            >
              {/* Pulse ring on hover */}
              {isHovered && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="24"
                  fill="none"
                  stroke={node.color}
                  strokeWidth="1"
                  strokeOpacity="0.4"
                  className="animate-ping"
                />
              )}
              {/* Outer halo */}
              <circle
                cx={node.x}
                cy={node.y}
                r="18"
                fill="#121214"
                stroke={isHovered ? node.color : '#26262A'}
                strokeWidth={isHovered ? 2 : 1}
              />
              {/* Inner core */}
              <circle
                cx={node.x}
                cy={node.y}
                r="5"
                fill={node.color}
              />
              <text
                x={node.x}
                y={node.y + 32}
                textAnchor="middle"
                className="font-mono text-[10px] font-medium fill-[#EDEDEF] pointer-events-none"
              >
                {node.short}
              </text>
            </g>
          );
        })}

        {/* Center Node (Knowledge / Shared Context) */}
        <g
          className="cursor-pointer"
          onMouseEnter={() => setHoveredNode('knowledge')}
          onMouseLeave={() => setHoveredNode(null)}
        >
          <circle
            cx={CENTER_NODE.x}
            cy={CENTER_NODE.y}
            r="32"
            fill="#121214"
            stroke={hoveredNode === 'knowledge' ? '#C6FF3D' : '#34D399'}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx={CENTER_NODE.x}
            cy={CENTER_NODE.y}
            r="22"
            fill="#1A1A1D"
            stroke="#26262A"
            strokeWidth="1"
          />
          <circle
            cx={CENTER_NODE.x}
            cy={CENTER_NODE.y}
            r="6"
            fill="#C6FF3D"
          />
          <text
            x={CENTER_NODE.x}
            y={CENTER_NODE.y + 4}
            textAnchor="middle"
            className="font-mono text-[9px] font-bold fill-[#0A0A0B] pointer-events-none select-none"
          >
            {/* hidden or subtle */}
          </text>
          <text
            x={CENTER_NODE.x}
            y={CENTER_NODE.y + 44}
            textAnchor="middle"
            className="font-mono text-[10px] font-bold fill-[#EDEDEF] uppercase tracking-wider pointer-events-none"
          >
            SHARED BRAIN
          </text>
        </g>
      </svg>
    </div>
  );
}

