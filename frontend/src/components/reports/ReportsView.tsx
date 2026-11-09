'use client';

import * as React from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  FileText, 
  Bot, 
  CheckCircle2, 
  Calendar, 
  Plus, 
  Clock, 
  RefreshCw, 
  Sparkles,
  ExternalLink,
  Layers,
  ChevronRight
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Modal } from '@/components/ui/modal';
import { Drawer } from '@/components/ui/drawer';
import { useToast } from '@/components/ui/toast';
import { analyticsService } from '@/services/analyticsService';
import { AnalyticsReport, ScheduledReportConfig } from '@/types';

export function ReportsView() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<'reports' | 'scheduled'>('reports');
  const [reports, setReports] = React.useState<AnalyticsReport[]>([]);
  const [scheduledReports, setScheduledReports] = React.useState<ScheduledReportConfig[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Generate Report Modal
  const [showGenerateModal, setShowGenerateModal] = React.useState(false);
  const [reportTitle, setReportTitle] = React.useState('');
  const [reportType, setReportType] = React.useState('executive');
  const [reportFormat, setReportFormat] = React.useState('pdf');
  const [startDate, setStartDate] = React.useState(new Date(Date.now() - 86400 * 14000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [generating, setGenerating] = React.useState(false);

  // Report Preview Drawer
  const [selectedReport, setSelectedReport] = React.useState<AnalyticsReport | null>(null);

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [reportsData, scheduledData] = await Promise.all([
        analyticsService.getReports(),
        analyticsService.getScheduledReports(),
      ]);
      setReports(reportsData || []);
      setScheduledReports(scheduledData || []);
    } catch (err: any) {
      showToast({
        title: 'Error Loading Reports',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGenerating(true);
      showToast({
        title: 'Synthesizing Report Telemetry',
        description: 'Analyzing tasks, commits, and generating AI Executive Summary...',
        variant: 'info',
      });

      const newReport = await analyticsService.generateReport({
        title: reportTitle,
        reportType,
        format: reportFormat,
        periodStart: startDate,
        periodEnd: endDate,
      });

      setReports((prev) => [newReport, ...prev]);
      setShowGenerateModal(false);
      setReportTitle('');

      showToast({
        title: 'Report Generated Successfully',
        description: `Ready for download in ${reportFormat.toUpperCase()} format.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Generation Failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadReport = (report: AnalyticsReport) => {
    const fmt = (report?.format || 'pdf').toUpperCase();
    showToast({
      title: 'Downloading Report File',
      description: `Downloading "${report?.title || 'Report'}" as ${fmt}...`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Reports & Analytics Hub"
        description="Autonomous PDF, Excel and CSV reports synthesizing actual database telemetry, velocity burndown charts, and AI-driven business intelligence."
        badge={
          <Badge variant="cyan" size="sm" className="gap-1.5 py-1 px-3 font-mono">
            <Bot className="w-3.5 h-3.5" />
            AI Executive Intelligence
          </Badge>
        }
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              className="gap-2 border-slate-700 hover:border-cyan-500/50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={() => setShowGenerateModal(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Generate Report
            </Button>
          </div>
        }
      />

      {/* TABS */}
      <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
        <TabsList className="bg-slate-900/60 p-1 border border-slate-800 rounded-xl">
          <TabsTrigger value="reports" className="gap-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <FileSpreadsheet className="w-4 h-4" /> Generated Reports ({reports.length})
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="gap-2 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
            <Calendar className="w-4 h-4" /> Scheduled Telemetry Runs ({scheduledReports.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: GENERATED REPORTS */}
        <TabsContent value="reports" className="space-y-4 mt-4">
          <div className="space-y-4">
            {(Array.isArray(reports) ? reports : []).filter((r): r is AnalyticsReport => Boolean(r && typeof r === 'object')).map((report) => {
              const formatStr = (report.format || 'pdf').toLowerCase();
              const reportTypeStr = (report.reportType || 'executive').replace('_', ' ').toUpperCase();

              return (
                <GlassCard 
                  key={report.id || `rep-${Math.random()}`} 
                  className="p-6 border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer"
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2.5">
                        <Badge variant={
                          formatStr === 'pdf' ? 'cyan' :
                          formatStr === 'excel' ? 'emerald' : 'purple'
                        } size="sm" className="font-mono">
                          {formatStr.toUpperCase()}
                        </Badge>

                        <Badge variant="default" size="sm" className="bg-slate-800 text-slate-300">
                          {reportTypeStr}
                        </Badge>

                        <span className="text-xs text-slate-500 font-mono">
                          Period: {report.periodStart || 'N/A'} to {report.periodEnd || 'N/A'}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white hover:text-cyan-400 transition-colors">
                        {report.title || 'Untitled Report'}
                      </h3>

                      <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed font-mono">
                        {report.aiExecutiveSummary || 'Summary ready for review.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadReport(report)}
                        className="gap-2 text-xs border-slate-700 hover:border-cyan-500/50"
                      >
                        <Download className="w-3.5 h-3.5 text-cyan-400" />
                        Download {formatStr.toUpperCase()}
                      </Button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </TabsContent>

        {/* TAB 2: SCHEDULED REPORTS */}
        <TabsContent value="scheduled" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(Array.isArray(scheduledReports) ? scheduledReports : []).filter(Boolean).map((sched) => (
              <GlassCard key={sched.id || `sched-${Math.random()}`} className="p-6 border-slate-800 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{sched.name || 'Scheduled Run'}</h3>
                    <span className="text-xs text-slate-500 font-mono">Frequency: {(sched.frequency || 'weekly').toUpperCase()}</span>
                  </div>
                  <Badge variant={sched.isActive ? 'emerald' : 'default'} size="sm">
                    {sched.isActive ? 'ACTIVE' : 'PAUSED'}
                  </Badge>
                </div>

                <div className="border-t border-slate-800 pt-3 space-y-1.5 text-xs text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Recipients:</span>
                    <span className="text-slate-200 font-mono">{(sched.recipients || []).join(', ') || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Next Scheduled Run:</span>
                    <span className="text-cyan-400 font-mono">{sched.nextRunAt ? new Date(sched.nextRunAt).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* GENERATE REPORT MODAL */}
      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title="Generate On-Demand Analytics Report"
      >
        <form onSubmit={handleGenerateReport} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Report Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Sprint 14 Final Performance Audit"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="executive">Executive Overview</option>
                <option value="project_health">Project Health Assessment</option>
                <option value="sprint_velocity">Sprint Velocity & Burndown</option>
                <option value="team_productivity">Team Productivity Telemetry</option>
                <option value="risk_forecast">Risk Forecasting</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Output Format</label>
              <select
                value={reportFormat}
                onChange={(e) => setReportFormat(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="pdf">PDF Report</option>
                <option value="excel">Excel Spreadsheet (.xlsx)</option>
                <option value="csv">Raw CSV Data</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Period Start</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Period End</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowGenerateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm" disabled={generating} className="gap-2">
              <Bot className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
              {generating ? 'Compiling Report...' : 'Synthesize Report'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* REPORT PREVIEW DRAWER */}
      <Drawer
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={selectedReport?.title || 'Report Inspection'}
        description={`Format: ${(selectedReport?.format || 'PDF').toUpperCase()} • Period: ${selectedReport?.periodStart || 'N/A'} to ${selectedReport?.periodEnd || 'N/A'}`}
      >
        {selectedReport && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Button
                variant="gradient"
                size="sm"
                onClick={() => handleDownloadReport(selectedReport)}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Download {(selectedReport?.format || 'pdf').toUpperCase()}
              </Button>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase text-slate-400 mb-2">Executive AI Synthesis</h4>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 font-mono leading-relaxed">
                {selectedReport.aiExecutiveSummary}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase text-slate-400 mb-2">Compiled Data Metrics</h4>
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-cyan-300 font-mono overflow-x-auto">
                {JSON.stringify(selectedReport.data || {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
