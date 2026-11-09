'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles, Play, CheckCircle2, RefreshCw, Activity, ShieldCheck, Clock, Terminal, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { aiAgentService, AgentMetadata, AgentExecutionRecord } from '@/services/aiAgentService';

export default function AIAgentsPage() {
  const { showToast } = useToast();
  const [agents, setAgents] = useState<AgentMetadata[]>([]);
  const [runningAgent, setRunningAgent] = useState<string | null>(null);
  const [recentExecution, setRecentExecution] = useState<AgentExecutionRecord | null>(null);
  const [executionHistory, setExecutionHistory] = useState<AgentExecutionRecord[]>([]);

  useEffect(() => {
    aiAgentService.getCatalog().then(setAgents);
    aiAgentService.getExecutions().then(setExecutionHistory);
  }, []);

  const handleRunAgent = async (id: string, name: string) => {
    setRunningAgent(id);
    try {
      const result = await aiAgentService.executeAgent(id, {
        context: 'Triggered from Autonomous AI Agents Hub',
      });

      if (result) {
        setRecentExecution(result);
        setExecutionHistory((prev) => [result, ...prev]);
        showToast({
          title: `${name} Execution Completed`,
          description: `Generated output with ${result.confidenceScore}% confidence in ${result.executionDurationMs}ms.`,
          variant: 'success',
        });
      }
    } catch {
      showToast({
        title: 'Execution Error',
        description: 'Failed to communicate with AI Engine.',
        variant: 'error',
      });
    } finally {
      setRunningAgent(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30 px-3 py-1 text-xs mb-2">
            LANGGRAPH MULTI-AGENT MESH
          </Badge>
          <h1 className="font-heading font-extrabold text-3xl text-white tracking-tight">
            Autonomous AI Agents Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor, orchestrate, and trigger specialized LangGraph AI agents powering your Agile sprint lifecycle.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 px-3 py-1.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>6 Agents Operational on Railway</span>
          </Badge>
        </div>
      </div>

      {/* Agents Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent, index) => {
          const isRunning = runningAgent === agent.id;
          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="glass-panel rounded-3xl p-6 border border-white/10 flex flex-col justify-between hover:border-indigo-500/40 transition-all duration-300 relative overflow-hidden group shadow-xl"
            >
              {/* Top Accent Bar */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${agent.color}`} />

              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${agent.color} flex items-center justify-center text-white shadow-lg`}>
                      <Bot className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-white text-base">
                        {agent.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-300 mb-6 leading-relaxed">
                  {agent.description}
                </p>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6 p-3 rounded-2xl bg-white/[0.02] border border-white/5 font-mono text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Tasks Handled</span>
                    <span className="font-bold text-white">{agent.tasksCompleted}+</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Confidence Index</span>
                    <span className="font-bold text-emerald-400">{agent.confidence}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <Button
                variant="gradient"
                size="sm"
                onClick={() => handleRunAgent(agent.id, agent.name)}
                disabled={isRunning}
                className="w-full gap-2 text-xs py-2 h-auto"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Executing via LangGraph...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Trigger {agent.name.split(' ')[0]} Agent</span>
                  </>
                )}
              </Button>
            </motion.div>
          );
        })}
      </div>

      {/* Execution Results Modal */}
      {recentExecution && (
        <Modal
          isOpen={!!recentExecution}
          onClose={() => setRecentExecution(null)}
          title={`Agent Output: ${recentExecution.agentName}`}
          description={`Execution finished in ${recentExecution.executionDurationMs}ms with ${recentExecution.confidenceScore}% confidence.`}
          maxWidth="lg"
          footer={
            <Button variant="outline" size="sm" onClick={() => setRecentExecution(null)}>
              Close Result
            </Button>
          }
        >
          <div className="space-y-4">
            <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Status: <strong className="text-emerald-400">Completed</strong></span>
              <span className="text-slate-400">Latency: <strong className="text-cyan-400">{recentExecution.executionDurationMs}ms</strong></span>
              <span className="text-slate-400">Model: <strong className="text-indigo-400">Gemini 1.5 Pro</strong></span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                Structured Output Payload
              </label>
              <pre className="p-4 rounded-2xl bg-black/80 border border-white/10 text-emerald-400 font-mono text-[11px] overflow-x-auto max-h-72 leading-relaxed">
                {JSON.stringify(recentExecution.outputPayload, null, 2)}
              </pre>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
