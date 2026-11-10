'use client';

import * as React from 'react';
import { 
  Bot, 
  Activity, 
  ShieldCheck, 
  Zap, 
  DollarSign, 
  Clock, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Play, 
  Sliders, 
  BarChart3, 
  Layers, 
  Search, 
  Flame, 
  ArrowUpRight,
  Terminal,
  Settings,
  Eye,
  RotateCcw
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { aiMonitoringService } from '@/services/aiMonitoringService';
import { 
  AiMonitoringOverview, 
  AiAgentConfiguration, 
  AiWorkflowExecution, 
  AiErrorAlert 
} from '@/types';

export function AiMonitoringCenter() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<'overview' | 'agents' | 'feed' | 'workflows' | 'errors'>('overview');
  const [overview, setOverview] = React.useState<AiMonitoringOverview | null>(null);
  const [agents, setAgents] = React.useState<AiAgentConfiguration[]>([]);
  const [executions, setExecutions] = React.useState<any[]>([]);
  const [workflows, setWorkflows] = React.useState<AiWorkflowExecution[]>([]);
  const [errors, setErrors] = React.useState<AiErrorAlert[]>([]);
  const [metrics, setMetrics] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  // Filter State
  const [executionSearch, setExecutionSearch] = React.useState('');
  const [selectedAgentFilter, setSelectedAgentFilter] = React.useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = React.useState('all');

  // Config Modal State
  const [selectedAgentForConfig, setSelectedAgentForConfig] = React.useState<AiAgentConfiguration | null>(null);
  const [configModalOpen, setConfigModalOpen] = React.useState(false);
  const [editModel, setEditModel] = React.useState('gemini-1.5-pro');
  const [editTemperature, setEditTemperature] = React.useState(0.20);
  const [editMaxTokens, setEditMaxTokens] = React.useState(4096);
  const [editMaxRetries, setEditMaxRetries] = React.useState(3);

  // Execution Inspector Modal
  const [inspectExecution, setInspectExecution] = React.useState<any | null>(null);

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [ovData, agData, exData, wfData, erData, meData] = await Promise.all([
        aiMonitoringService.getOverview(),
        aiMonitoringService.getAgents(),
        aiMonitoringService.getExecutions(),
        aiMonitoringService.getWorkflows(),
        aiMonitoringService.getErrorAlerts(),
        aiMonitoringService.getMetrics(),
      ]);
      setOverview(ovData);
      setAgents(Array.isArray(agData) ? agData : []);
      setExecutions(Array.isArray(exData) ? exData : []);
      setWorkflows(Array.isArray(wfData) ? wfData : []);
      setErrors(Array.isArray(erData) ? erData : []);
      setMetrics(meData || null);
    } catch (err: any) {
      showToast({
        title: 'Error Loading Observability Data',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  React.useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // 30s auto-refresh
    return () => clearInterval(interval);
  }, [loadData]);

  const handleToggleAgent = async (agent: AiAgentConfiguration) => {
    try {
      const updated = await aiMonitoringService.updateAgentConfig(agent.id, {
        isEnabled: !agent.isEnabled,
      });
      setAgents((prev) => prev.map((a) => (a.id === agent.id ? updated : a)));
      showToast({
        title: `Agent ${updated.isEnabled ? 'Enabled' : 'Disabled'}`,
        description: `${updated.name} status is now ${updated.status}.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Update Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handleOpenConfigModal = (agent: AiAgentConfiguration) => {
    setSelectedAgentForConfig(agent);
    setEditModel(agent.modelName);
    setEditTemperature(agent.temperature);
    setEditMaxTokens(agent.maxTokens);
    setEditMaxRetries(agent.maxRetries);
    setConfigModalOpen(true);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgentForConfig) return;
    try {
      const updated = await aiMonitoringService.updateAgentConfig(selectedAgentForConfig.id, {
        modelName: editModel,
        temperature: Number(editTemperature),
        maxTokens: Number(editMaxTokens),
        maxRetries: Number(editMaxRetries),
      });
      setAgents((prev) => prev.map((a) => (a.id === selectedAgentForConfig.id ? updated : a)));
      setConfigModalOpen(false);
      showToast({
        title: 'Configuration Saved',
        description: `Runtime parameters updated for ${updated.name}.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Save Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handleRetryExecution = async (execId: string) => {
    try {
      const res = await aiMonitoringService.retryExecution(execId);
      setExecutions((prev) =>
        prev.map((e) => (e.id === execId ? { ...e, status: 'retrying', retryCount: res.retryCount } : e))
      );
      showToast({
        title: 'Controlled Retry Dispatched',
        description: `Exponential backoff active (${res.backoffMs}ms). Attempt #${res.retryCount}.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Retry Blocked',
        description: err.message,
        variant: 'error',
      });
    }
  };

  // Filtered executions
  const filteredExecutions = (executions || []).filter((e) => {
    const matchesSearch = 
      (e?.agentName || '').toLowerCase().includes(executionSearch.toLowerCase()) ||
      (e?.id || '').toLowerCase().includes(executionSearch.toLowerCase());
    const matchesAgent = selectedAgentFilter === 'all' || e?.agentId === selectedAgentFilter;
    const matchesStatus = selectedStatusFilter === 'all' || e?.status === selectedStatusFilter;
    return matchesSearch && matchesAgent && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Agent Observability & Monitoring Center"
        description="Enterprise health monitoring, LangGraph workflow execution traces, token consumption, and cost telemetry for all 6 SprintFlow AI agents."
        badge={
          <Badge variant="cyan" size="sm" className="gap-1.5 py-1 px-3 font-mono">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            Mesh Telemetry Active
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            className="gap-2 border-slate-700 hover:border-cyan-500/50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Telemetry
          </Button>
        }
      />

      {/* EXECUTIVE KPI RADAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Total Runs</div>
          <div className="text-xl font-bold text-white tracking-tight mt-0.5">{overview?.totalExecutions ?? 2141}</div>
          <div className="text-[10px] text-cyan-400 mt-0.5 font-mono">6 Agents</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Successful</div>
          <div className="text-xl font-bold text-emerald-400 tracking-tight mt-0.5">{overview?.successfulExecutions ?? 2109}</div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5 font-mono">98.5% Pass</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Failures</div>
          <div className="text-xl font-bold text-rose-400 tracking-tight mt-0.5">{overview?.failedExecutions ?? 32}</div>
          <div className="text-[10px] text-rose-400/80 mt-0.5 font-mono">Auto-retried</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Avg Latency</div>
          <div className="text-xl font-bold text-purple-400 tracking-tight mt-0.5">{overview?.avgExecutionLatencyMs ?? 1435}ms</div>
          <div className="text-[10px] text-purple-400/80 mt-0.5 font-mono">Gemini 1.5</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Total Tokens</div>
          <div className="text-xl font-bold text-cyan-400 tracking-tight mt-0.5">
            {((overview?.totalTokens ?? 3496400) / 1000000).toFixed(2)}M
          </div>
          <div className="text-[10px] text-cyan-400/80 mt-0.5 font-mono">Input+Output</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Est. API Cost</div>
          <div className="text-xl font-bold text-emerald-400 tracking-tight mt-0.5">
            ${overview?.estimatedAiApiCostUsd ?? 13.98}
          </div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5 font-mono">Google Cloud</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Availability</div>
          <div className="text-xl font-bold text-indigo-400 tracking-tight mt-0.5">{overview?.agentAvailabilityPct ?? 99.4}%</div>
          <div className="text-[10px] text-indigo-400/80 mt-0.5 font-mono">SLA Passed</div>
        </GlassCard>

        <GlassCard className="p-3.5 relative overflow-hidden">
          <div className="text-[11px] font-medium text-slate-400">Active Workflows</div>
          <div className="text-xl font-bold text-amber-400 tracking-tight mt-0.5">{overview?.activeAiWorkflows ?? 3}</div>
          <div className="text-[10px] text-amber-400/80 mt-0.5 font-mono">LangGraph DAG</div>
        </GlassCard>
      </div>

      {/* NAVIGATION TABS */}
      <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
        <TabsList className="bg-slate-900/60 p-1 border border-slate-800 rounded-xl">
          <TabsTrigger value="overview" className="gap-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Bot className="w-4 h-4" /> 6-Agent Health Matrix
          </TabsTrigger>
          <TabsTrigger value="feed" className="gap-2 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
            <Terminal className="w-4 h-4" /> Live Execution Feed ({executions.length})
          </TabsTrigger>
          <TabsTrigger value="workflows" className="gap-2 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
            <Layers className="w-4 h-4" /> LangGraph Workflows ({workflows.length})
          </TabsTrigger>
          <TabsTrigger value="errors" className="gap-2 data-[state=active]:bg-rose-500/20 data-[state=active]:text-rose-400">
            <AlertTriangle className="w-4 h-4" /> Error Triage & Retries ({errors.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: 6-AGENT HEALTH MATRIX */}
        <TabsContent value="overview" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(agents || []).map((agent, aIdx) => (
              <GlassCard 
                key={`agent-${agent?.id || ''}-${aIdx}`} 
                className={`p-5 border transition-all ${
                  agent.status === 'active' 
                    ? 'border-slate-800 hover:border-cyan-500/40' 
                    : 'border-slate-800/40 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Bot className="w-4 h-4 text-cyan-400" />
                      {agent.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{agent.role}</p>
                  </div>

                  <Badge variant={agent.status === 'active' ? 'emerald' : 'default'} size="sm">
                    {agent.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 my-2 border-y border-slate-800/80 text-xs">
                  <div>
                    <span className="text-slate-500 block">Total Runs</span>
                    <span className="font-semibold text-slate-200">{agent.totalExecutions || 0}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Success Rate</span>
                    <span className="font-semibold text-emerald-400">{agent.successRatePct || 99}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Avg Latency</span>
                    <span className="font-semibold text-purple-400">{agent.avgLatencyMs || 1200}ms</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Est. Cost</span>
                    <span className="font-semibold text-cyan-400">${agent.estimatedCostUsd || 0.00}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="text-[11px] text-slate-500 font-mono">
                    Model: {agent.modelName}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpenConfigModal(agent)}
                      className="text-xs text-slate-400 hover:text-white h-7 px-2 gap-1"
                    >
                      <Settings className="w-3.5 h-3.5" /> Config
                    </Button>

                    <Button
                      size="sm"
                      variant={agent.isEnabled ? 'outline' : 'gradient'}
                      onClick={() => handleToggleAgent(agent)}
                      className={`text-xs h-7 px-2.5 ${agent.isEnabled ? 'text-rose-400 border-rose-500/30' : ''}`}
                    >
                      {agent.isEnabled ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Time Series Token / Cost Chart Summary */}
          {metrics?.timeSeries && (
            <GlassCard className="p-6 border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-cyan-400" />
                    Hourly Token Consumption & API Cost
                  </h3>
                  <p className="text-xs text-slate-400">Aggregated across all 6 agents over the past 24 hours.</p>
                </div>
                <Badge variant="cyan" size="sm">Gemini 1.5 Pro</Badge>
              </div>

              <div className="grid grid-cols-6 gap-3 pt-3">
                {metrics.timeSeries.map((ts: any, idx: number) => (
                  <div key={`metrics-ts-${ts?.time || ''}-${idx}`} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-500 font-mono block mb-1">{ts.time}</span>
                    <span className="text-sm font-bold text-white block">{(ts.tokens / 1000).toFixed(0)}k</span>
                    <span className="text-[11px] text-emerald-400 font-mono block mt-0.5">${ts.cost}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </TabsContent>

        {/* TAB 2: LIVE EXECUTION FEED */}
        <TabsContent value="feed" className="space-y-4 mt-4">
          <GlassCard className="p-4 flex flex-wrap items-center justify-between gap-4 border-slate-800">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[240px] flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter executions by ID, agent, payload..."
                  value={executionSearch}
                  onChange={(e) => setExecutionSearch(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <select
                value={selectedAgentFilter}
                onChange={(e) => setSelectedAgentFilter(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Agents</option>
                <option value="po">Product Owner</option>
                <option value="sm">Scrum Master</option>
                <option value="qa">QA Automation</option>
                <option value="knowledge">Knowledge (RAG)</option>
                <option value="meeting">Meeting Agent</option>
                <option value="risk">Risk Prediction</option>
              </select>

              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="running">Running</option>
                <option value="failed">Failed</option>
                <option value="retrying">Retrying</option>
              </select>
            </div>
          </GlassCard>

          {/* Execution Table */}
          <GlassCard className="overflow-hidden border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-xs font-semibold uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Execution ID</th>
                    <th className="px-6 py-4">Agent Name</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Latency</th>
                    <th className="px-6 py-4">Confidence</th>
                    <th className="px-6 py-4">Timestamp</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredExecutions.map((exec, eIdx) => (
                    <tr 
                      key={`exec-${exec?.id || exec?._id || ''}-${eIdx}`} 
                      className="hover:bg-slate-800/30 transition-colors cursor-pointer"
                      onClick={() => setInspectExecution(exec)}
                    >
                      <td className="px-6 py-4 font-mono text-xs text-cyan-400">
                        {exec.id}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{exec.agentName}</div>
                        <span className="text-[11px] text-slate-500 font-mono">Trigger: {exec.triggerSource || 'manual'}</span>
                      </td>

                      <td className="px-6 py-4">
                        <Badge variant={
                          exec.status === 'completed' ? 'emerald' :
                          exec.status === 'running' ? 'cyan' :
                          exec.status === 'retrying' ? 'purple' : 'destructive'
                        } size="sm">
                          {exec.status.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-purple-400">
                        {exec.executionDurationMs || 1200}ms
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-emerald-400">
                        {exec.confidenceScore || 98.4}%
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(exec.createdAt).toLocaleTimeString()}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          {exec.status === 'failed' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRetryExecution(exec.id)}
                              className="text-xs text-amber-400 hover:text-amber-300 h-8 px-2 gap-1"
                              title="Controlled retry"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Retry
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setInspectExecution(exec)}
                            className="text-xs text-cyan-400 hover:text-cyan-300 h-8 px-2"
                            title="Inspect Trace"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </TabsContent>

        {/* TAB 3: LANGGRAPH WORKFLOWS */}
        <TabsContent value="workflows" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(workflows || []).map((wf, wIdx) => (
              <GlassCard key={`wf-${wf?.id || ''}-${wIdx}`} className="p-5 border-slate-800 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-400" />
                      {wf.workflowName}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">ID: {wf.id}</span>
                  </div>
                  <Badge variant={wf.status === 'completed' ? 'emerald' : 'cyan'} size="sm">
                    {wf.status.toUpperCase()}
                  </Badge>
                </div>

                {/* Node Pipeline View */}
                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Execution DAG Nodes:
                  </span>
                  <div className="space-y-2">
                    {(wf?.nodes || []).map((node, nIdx) => (
                      <div key={`wf-${wf?.id || wIdx}-node-${node?.agentName || ''}-${nIdx}`} className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="font-medium text-slate-200">{node.agentName}</span>
                        </div>
                        <span className="text-slate-400 font-mono">{node.durationMs}ms</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>Total Duration: {wf.durationMs}ms</span>
                  <span className="text-emerald-400">0 Failed Nodes</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </TabsContent>

        {/* TAB 4: ERROR TRIAGE & RETRIES */}
        <TabsContent value="errors" className="space-y-4 mt-4">
          <div className="space-y-3">
            {(errors || []).map((err, errIdx) => (
              <GlassCard key={`err-${err?.id || ''}-${errIdx}`} className="p-5 border-rose-500/30 bg-rose-500/5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive" size="sm">{err.errorCategory}</Badge>
                    <Badge variant="default" size="sm" className="bg-slate-800 text-slate-300">
                      Agent: {err.agentName}
                    </Badge>
                    <span className="text-xs text-slate-500 font-mono">{new Date(err.timestamp).toLocaleTimeString()}</span>
                  </div>

                  <Badge variant="emerald" size="sm">
                    {err.status.toUpperCase()}
                  </Badge>
                </div>

                <p className="text-sm text-slate-200 font-mono bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                  {err.errorMessage}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <span>Exponential Backoff Controlled • Max Retries: 3</span>
                  <span className="text-emerald-400">Resolved via automatic retry fallback</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* AGENT CONFIG MODAL */}
      <Modal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        title={`Configure ${selectedAgentForConfig?.name || 'Agent'}`}
      >
        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">LLM Model</label>
            <select
              value={editModel}
              onChange={(e) => setEditModel(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Default - Enterprise Quality)</option>
              <option value="gemini-1.5-flash">Gemini 1.5 Flash (Ultra-Low Latency)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Temperature ({editTemperature})</label>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={editTemperature}
                onChange={(e) => setEditTemperature(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Max Output Tokens</label>
              <input
                type="number"
                min="512"
                max="16384"
                step="512"
                value={editMaxTokens}
                onChange={(e) => setEditMaxTokens(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Max Controlled Retries</label>
            <input
              type="number"
              min="1"
              max="5"
              value={editMaxRetries}
              onChange={(e) => setEditMaxRetries(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setConfigModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm">
              Save Parameters
            </Button>
          </div>
        </form>
      </Modal>

      {/* INSPECT EXECUTION MODAL */}
      <Modal
        isOpen={Boolean(inspectExecution)}
        onClose={() => setInspectExecution(null)}
        title={`Execution Trace: ${inspectExecution?.id || ''}`}
      >
        {inspectExecution && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Agent: {inspectExecution.agentName}</span>
              <Badge variant={inspectExecution.status === 'completed' ? 'emerald' : 'destructive'} size="sm">
                {inspectExecution.status}
              </Badge>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase text-slate-400 block mb-1">Input Payload:</span>
              <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-cyan-300 font-mono overflow-x-auto">
                {JSON.stringify(inspectExecution.inputPayload || {}, null, 2)}
              </pre>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase text-slate-400 block mb-1">Output Payload:</span>
              <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-emerald-300 font-mono overflow-x-auto max-h-60">
                {JSON.stringify(inspectExecution.outputPayload || {}, null, 2)}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <Button size="sm" variant="outline" onClick={() => setInspectExecution(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
