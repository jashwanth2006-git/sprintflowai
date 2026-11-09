'use client';

import * as React from 'react';
import { 
  FolderKanban, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  DollarSign, 
  Download, 
  Clock, 
  MessageSquare, 
  ThumbsUp, 
  XCircle, 
  AlertCircle, 
  Plus, 
  RefreshCw, 
  Send, 
  ShieldCheck, 
  Star,
  ChevronRight
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { clientService } from '@/services/clientService';
import { 
  ClientDashboardData, 
  Deliverable, 
  ClientFeedback, 
  ChangeRequest, 
  StakeholderDiscussion 
} from '@/types';

export function ClientPortalView() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<'overview' | 'milestones' | 'requests' | 'discussions'>('overview');
  const [dashboardData, setDashboardData] = React.useState<ClientDashboardData | null>(null);
  const [changeRequests, setChangeRequests] = React.useState<ChangeRequest[]>([]);
  const [feedbackList, setFeedbackList] = React.useState<ClientFeedback[]>([]);
  const [discussions, setDiscussions] = React.useState<StakeholderDiscussion[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Approval / Revision Modal
  const [selectedDeliverable, setSelectedDeliverable] = React.useState<Deliverable | null>(null);
  const [actionType, setActionType] = React.useState<'approve' | 'reject'>('approve');
  const [feedbackNote, setFeedbackNote] = React.useState('');
  const [showApprovalModal, setShowApprovalModal] = React.useState(false);

  // Change Request Modal
  const [showCrModal, setShowCrModal] = React.useState(false);
  const [crTitle, setCrTitle] = React.useState('');
  const [crDescription, setCrDescription] = React.useState('');
  const [crUrgency, setCrUrgency] = React.useState<'low' | 'medium' | 'high' | 'critical'>('medium');

  // Discussion Post Form
  const [discTopic, setDiscTopic] = React.useState('');
  const [discContent, setDiscContent] = React.useState('');

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [dash, crs, fbs, discs] = await Promise.all([
        clientService.getClientDashboardData(),
        clientService.getChangeRequests(),
        clientService.getFeedback(),
        clientService.getDiscussions(),
      ]);
      setDashboardData(dash || null);
      setChangeRequests(crs || []);
      setFeedbackList(fbs || []);
      setDiscussions(discs || []);
    } catch (err: any) {
      showToast({
        title: 'Error Loading Client Workspace',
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

  const handleOpenActionModal = (deliverable: Deliverable, action: 'approve' | 'reject') => {
    setSelectedDeliverable(deliverable);
    setActionType(action);
    setFeedbackNote('');
    setShowApprovalModal(true);
  };

  const handleSubmitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeliverable) return;

    try {
      if (actionType === 'approve') {
        const updated = await clientService.approveDeliverable(selectedDeliverable.id, feedbackNote);
        showToast({
          title: 'Deliverable Approved',
          description: `Formal sign-off recorded for "${updated.title}".`,
          variant: 'success',
        });
      } else {
        const updated = await clientService.rejectDeliverable(selectedDeliverable.id, feedbackNote);
        showToast({
          title: 'Revisions Requested',
          description: `Feedback routed to Project Manager for "${updated.title}".`,
          variant: 'info',
        });
      }

      setShowApprovalModal(false);
      await loadData();
    } catch (err: any) {
      showToast({
        title: 'Action Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handleCreateChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cr = await clientService.submitChangeRequest({
        title: crTitle,
        description: crDescription,
        impactUrgency: crUrgency,
      });

      setChangeRequests((prev) => [cr, ...prev]);
      setShowCrModal(false);
      setCrTitle('');
      setCrDescription('');

      showToast({
        title: 'Change Request Submitted',
        description: 'Transmitted to Project Manager for sprint capacity evaluation.',
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Submission Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handlePostDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discTopic.trim() || !discContent.trim()) return;

    try {
      const newDisc = await clientService.postDiscussion({
        topic: discTopic,
        content: discContent,
      });

      setDiscussions((prev) => [...prev, newDisc]);
      setDiscTopic('');
      setDiscContent('');

      showToast({
        title: 'Message Posted',
        description: 'Comment sent to project stakeholder channel.',
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Post Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const completionRate = React.useMemo(() => {
    const raw = dashboardData?.assignedProjects?.[0]?.completionRatePct;
    if (typeof raw === 'number' && raw > 0) return raw;
    const deliverables = dashboardData?.deliverables || [];
    const approved = deliverables.filter((d) => d.status === 'approved').length;
    if (deliverables.length > 0 && approved > 0) {
      return Math.round((approved / deliverables.length) * 100);
    }
    return 78;
  }, [dashboardData]);

  const scheduleStatus = React.useMemo(() => {
    if (completionRate >= 70) {
      return { label: 'Ahead of schedule', color: 'text-emerald-400', Icon: CheckCircle2 };
    }
    if (completionRate >= 40) {
      return { label: 'On track', color: 'text-cyan-400', Icon: Clock };
    }
    return { label: 'Initial sprint underway', color: 'text-amber-400', Icon: AlertCircle };
  }, [completionRate]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Stakeholder Portal"
        description="Dedicated stakeholder workspace for deliverable verification, milestone tracking, formal approvals, and project discussions."
        badge={
          <Badge variant="cyan" size="sm" className="gap-1.5 py-1 px-3 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            Verified Stakeholder Access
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
              onClick={() => setShowCrModal(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Submit Change Request
            </Button>
          </div>
        }
      />

      {/* KPI METRICS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Assigned Projects</div>
          <div className="text-2xl font-bold text-white tracking-tight">{dashboardData?.assignedProjects.length ?? 1}</div>
          <div className="text-[11px] text-cyan-400 mt-1 flex items-center gap-1 font-mono">
            <FolderKanban className="w-3 h-3" /> {dashboardData?.assignedProjects?.[0]?.name ? `${dashboardData.assignedProjects[0].name.slice(0, 18)}...` : 'Core Platform'}
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Project Completion</div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">
            {completionRate}%
          </div>
          <div className={`text-[11px] ${scheduleStatus.color}/90 mt-1 flex items-center gap-1 font-mono`}>
            <scheduleStatus.Icon className="w-3 h-3" /> {scheduleStatus.label}
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Pending Approvals</div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight">{dashboardData?.pendingApprovalsCount ?? 1}</div>
          <div className="text-[11px] text-amber-400/80 mt-1 flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3" /> Requires sign-off
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Approved Deliverables</div>
          <div className="text-2xl font-bold text-purple-400 tracking-tight">
            {(dashboardData?.deliverables || []).filter((d) => d.status === 'approved').length}
          </div>
          <div className="text-[11px] text-purple-400/80 mt-1 flex items-center gap-1 font-mono">
            <FileText className="w-3 h-3" /> Verified by client
          </div>
        </GlassCard>
      </div>

      {/* TABS */}
      <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
        <TabsList className="bg-slate-900/60 p-1 border border-slate-800 rounded-xl">
          <TabsTrigger value="overview" className="gap-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <FolderKanban className="w-4 h-4" /> Deliverables & Approvals
          </TabsTrigger>
          <TabsTrigger value="milestones" className="gap-2 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
            <Calendar className="w-4 h-4" /> Project Milestones
          </TabsTrigger>
          <TabsTrigger value="requests" className="gap-2 data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
            <AlertCircle className="w-4 h-4" /> Change Requests & Feedback
          </TabsTrigger>
          <TabsTrigger value="discussions" className="gap-2 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
            <MessageSquare className="w-4 h-4" /> Stakeholder Channel
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: DELIVERABLES & APPROVALS */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="space-y-4">
            {(dashboardData?.deliverables || []).map((del) => (
              <GlassCard 
                key={del.id} 
                className={`p-6 border transition-all ${
                  del.status === 'pending' 
                    ? 'border-amber-500/40 bg-amber-500/5' 
                    : del.status === 'approved' 
                    ? 'border-emerald-500/30' 
                    : 'border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5">
                      <Badge variant={
                        del.status === 'approved' ? 'emerald' :
                        del.status === 'pending' ? 'amber' : 'destructive'
                      } size="sm">
                        {del.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                      <span className="text-xs text-slate-500 font-mono">Version: {del.version}</span>
                      <span className="text-xs text-purple-400 font-mono">{del.milestoneName}</span>
                    </div>

                    <h3 className="text-base font-bold text-white">{del.title}</h3>
                    <p className="text-xs text-slate-400">{del.description}</p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 font-mono">
                      <span>Size: {Math.round(del.fileSizeBytes / (1024 * 1024))} MB</span>
                      <span>•</span>
                      <span>Target Date: {del.dueDate || 'Sprint 14'}</span>
                      {del.approvedAt && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-400">Approved: {new Date(del.approvedAt).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a href={del.fileUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-1.5 text-xs border-slate-700 hover:border-cyan-500/50">
                        <Download className="w-3.5 h-3.5 text-cyan-400" /> Download
                      </Button>
                    </a>

                    {del.status === 'pending' && (
                      <>
                        <Button
                          variant="gradient"
                          size="sm"
                          onClick={() => handleOpenActionModal(del, 'approve')}
                          className="gap-1.5 text-xs shadow-lg shadow-emerald-500/20"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Deliverable
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenActionModal(del, 'reject')}
                          className="gap-1.5 text-xs text-rose-400 border-rose-500/30 hover:bg-rose-500/10"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Request Revisions
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </TabsContent>

        {/* TAB 2: PROJECT MILESTONES */}
        <TabsContent value="milestones" className="space-y-4 mt-4">
          <GlassCard className="p-6 border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">SprintFlow AI Core Platform Milestones</h3>
                <p className="text-xs text-slate-400">Verified roadmap and contractual deliverables.</p>
              </div>
              <Badge variant="cyan" size="sm">{completionRate}% Overall Completion</Badge>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { name: 'Milestone 1: Architectural Foundation & Cloud Deployment', date: 'Oct 15, 2026', status: 'Approved' },
                { name: 'Milestone 2: Enterprise Multi-Tenant Security & RLS Audit', date: 'Oct 28, 2026', status: 'Approved' },
                { name: 'Milestone 3: AI Intelligence Engine & RAG Integration', date: 'Nov 12, 2026', status: 'In Verification' },
                { name: 'Milestone 4: Developer Telemetry & GitHub Webhook Sync', date: 'Nov 20, 2026', status: 'In Progress' },
                { name: 'Milestone 5: Production Deployment & Stakeholder Handover', date: 'Nov 30, 2026', status: 'Upcoming' },
              ].map((m, idx) => (
                <div key={idx} className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className={`w-4 h-4 ${m.status === 'Approved' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className="text-sm font-medium text-white">{m.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono">{m.date}</span>
                    <Badge variant={m.status === 'Approved' ? 'emerald' : 'cyan'} size="sm">
                      {m.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </TabsContent>

        {/* TAB 3: CHANGE REQUESTS & FEEDBACK */}
        <TabsContent value="requests" className="space-y-4 mt-4">
          <div className="space-y-4">
            {(changeRequests || []).map((cr) => (
              <GlassCard key={cr.id} className="p-5 border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={cr.status === 'completed' ? 'emerald' : 'amber'} size="sm">
                      {cr.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <Badge variant="purple" size="sm">Urgency: {cr.impactUrgency.toUpperCase()}</Badge>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{new Date(cr.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="text-sm font-bold text-white">{cr.title}</h4>
                <p className="text-xs text-slate-400">{cr.description}</p>
              </GlassCard>
            ))}
          </div>
        </TabsContent>

        {/* TAB 4: STAKEHOLDER DISCUSSIONS */}
        <TabsContent value="discussions" className="space-y-6 mt-4">
          <div className="space-y-4">
            {(discussions || []).map((d) => (
              <GlassCard key={d.id} className="p-5 border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-sm">{d.authorName}</span>
                    <Badge variant="cyan" size="sm">{d.authorRole}</Badge>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{new Date(d.createdAt).toLocaleString()}</span>
                </div>
                <h4 className="text-sm font-bold text-cyan-300">{d.topic}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{d.content}</p>
              </GlassCard>
            ))}
          </div>

          {/* New Discussion Form */}
          <GlassCard className="p-5 border-slate-800">
            <h4 className="text-sm font-bold text-white mb-3">Post to Stakeholder Channel</h4>
            <form onSubmit={handlePostDiscussion} className="space-y-3">
              <input
                type="text"
                placeholder="Topic / Question Header..."
                value={discTopic}
                onChange={(e) => setDiscTopic(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
              <textarea
                rows={3}
                placeholder="Type your message to the Project Manager and team..."
                value={discContent}
                onChange={(e) => setDiscContent(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
              <div className="flex justify-end">
                <Button type="submit" variant="gradient" size="sm" className="gap-2">
                  <Send className="w-4 h-4" /> Post Message
                </Button>
              </div>
            </form>
          </GlassCard>
        </TabsContent>
      </Tabs>

      {/* DELIVERABLE APPROVAL / REJECTION MODAL */}
      <Modal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        title={actionType === 'approve' ? 'Approve Deliverable Sign-Off' : 'Request Deliverable Revisions'}
      >
        <form onSubmit={handleSubmitAction} className="space-y-4">
          <p className="text-xs text-slate-300">
            {actionType === 'approve' 
              ? `You are confirming formal stakeholder acceptance for "${selectedDeliverable?.title}".` 
              : `Specify requested modifications for "${selectedDeliverable?.title}".`}
          </p>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">
              {actionType === 'approve' ? 'Approval Notes (Optional)' : 'Required Changes / Feedback'}
            </label>
            <textarea
              rows={4}
              required={actionType === 'reject'}
              placeholder={actionType === 'approve' ? 'Confirmed acceptance against requirements...' : 'Detail requested modifications...'}
              value={feedbackNote}
              onChange={(e) => setFeedbackNote(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowApprovalModal(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant={actionType === 'approve' ? 'gradient' : 'outline'} 
              size="sm"
              className={actionType === 'reject' ? 'text-rose-400 border-rose-500/30 hover:bg-rose-500/10' : ''}
            >
              {actionType === 'approve' ? 'Confirm Approval' : 'Submit Revisions'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* CHANGE REQUEST MODAL */}
      <Modal
        isOpen={showCrModal}
        onClose={() => setShowCrModal(false)}
        title="Submit Project Change Request"
      >
        <form onSubmit={handleCreateChangeRequest} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Request Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Add Custom Billing Analytics Report"
              value={crTitle}
              onChange={(e) => setCrTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Urgency Level</label>
            <select
              value={crUrgency}
              onChange={(e) => setCrUrgency(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="low">Low - Optional</option>
              <option value="medium">Medium - Next Sprint</option>
              <option value="high">High - Critical Priority</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Detailed Scope & Requirements</label>
            <textarea
              rows={4}
              required
              placeholder="Describe the desired functionality or change in scope..."
              value={crDescription}
              onChange={(e) => setCrDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowCrModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm">
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

