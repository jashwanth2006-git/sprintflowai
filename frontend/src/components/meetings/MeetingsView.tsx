'use client';

import * as React from 'react';
import { 
  Video, 
  Bot, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Users, 
  ArrowRight, 
  MessageSquare, 
  Play, 
  Calendar, 
  Upload, 
  AlertTriangle, 
  ShieldAlert, 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  Check, 
  Layers, 
  ChevronRight,
  TrendingUp,
  Flame,
  CheckCheck
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { meetingService } from '@/services/meetingService';
import { 
  Meeting, 
  MeetingCategoryType, 
  MeetingActionItem, 
  MeetingAnalyticsOverview,
  MeetingSummary 
} from '@/types';

export function MeetingsView() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<'hub' | 'detail' | 'action_items' | 'analytics'>('hub');
  const [meetings, setMeetings] = React.useState<Meeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = React.useState<Meeting | null>(null);
  const [analytics, setAnalytics] = React.useState<MeetingAnalyticsOverview | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [processingAi, setProcessingAi] = React.useState<boolean>(false);

  // Filters
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [selectedStatus, setSelectedStatus] = React.useState<string>('all');

  // Modals
  const [showScheduleModal, setShowScheduleModal] = React.useState(false);
  const [showUploadModal, setShowUploadModal] = React.useState(false);

  // Schedule Form State
  const [newTitle, setNewTitle] = React.useState('');
  const [newDescription, setNewDescription] = React.useState('');
  const [newType, setNewType] = React.useState<MeetingCategoryType>('daily_standup');
  const [newScheduledAt, setNewScheduledAt] = React.useState(new Date().toISOString().slice(0, 16));
  const [newDuration, setNewDuration] = React.useState(30);
  const [newAgenda, setNewAgenda] = React.useState('');

  // Upload Form State
  const [uploadTranscript, setUploadTranscript] = React.useState('');
  const [uploadFileName, setUploadFileName] = React.useState('');

  // Load initial data
  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [meetingsData, analyticsData] = await Promise.all([
        meetingService.getMeetings(),
        meetingService.getAnalytics(),
      ]);
      const validMeetings = Array.isArray(meetingsData) 
        ? meetingsData.filter((m) => Boolean(m && (m.id || m.title || (m as any).name))) 
        : [];
      setMeetings(validMeetings);
      setAnalytics(analyticsData || null);
      if (validMeetings.length > 0 && !selectedMeeting) {
        // Load full details of first meeting
        try {
          const fullDetail = await meetingService.getMeetingById(validMeetings[0].id);
          if (fullDetail) setSelectedMeeting(fullDetail);
          else setSelectedMeeting(validMeetings[0]);
        } catch {
          setSelectedMeeting(validMeetings[0]);
        }
      }
    } catch (err: any) {
      showToast({
        title: 'Error Loading Meetings',
        description: err.message || 'Failed to fetch meetings',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast, selectedMeeting]);

  React.useEffect(() => {
    loadData();
  }, []);

  const handleSelectMeeting = async (meeting: Meeting) => {
    if (!meeting) return;
    try {
      const full = await meetingService.getMeetingById(meeting.id);
      setSelectedMeeting(full || meeting);
      setActiveTab('detail');
    } catch {
      setSelectedMeeting(meeting);
      setActiveTab('detail');
    }
  };

  const handleProcessMeeting = async (meetingId: string, transcriptText?: string) => {
    try {
      setProcessingAi(true);
      showToast({
        title: 'Meeting Agent Activated',
        description: 'Analyzing transcript with Gemini 1.5 Pro and extracting action items...',
        variant: 'info',
      });

      const res = await meetingService.processWithAI(meetingId, transcriptText);
      const full = await meetingService.getMeetingById(meetingId);
      setSelectedMeeting(full);

      // Update in meetings list
      setMeetings((prev) => prev.map((m) => (m.id === meetingId ? full : m)));

      showToast({
        title: 'Intelligence Processing Complete',
        description: `Extracted ${res.actionItems.length} action items and key architectural decisions.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Processing Failed',
        description: err.message || 'AI processing encountered an error',
        variant: 'error',
      });
    } finally {
      setProcessingAi(false);
    }
  };

  const handleApproveActionItem = async (meetingId: string, actionId: string) => {
    try {
      const res = await meetingService.approveActionItem(meetingId, actionId);
      
      // Update local state
      if (selectedMeeting && selectedMeeting.id === meetingId) {
        setSelectedMeeting({
          ...selectedMeeting,
          actionItems: (selectedMeeting.actionItems || []).map((a) =>
            a.id === actionId ? res.actionItem : a
          ),
        });
      }

      showToast({
        title: 'Action Item Converted to Backlog Ticket!',
        description: `Saved to Project Backlog as ticket "${res.createdTask.key} - ${res.createdTask.title}".`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Approval Failed',
        description: err.message || 'Could not approve action item',
        variant: 'error',
      });
    }
  };

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await meetingService.createMeeting({
        title: newTitle,
        description: newDescription,
        meetingType: newType,
        scheduledAt: new Date(newScheduledAt).toISOString(),
        durationMinutes: Number(newDuration),
        agenda: newAgenda,
      });

      setMeetings((prev) => [created, ...prev]);
      setShowScheduleModal(false);
      setNewTitle('');
      setNewDescription('');
      setNewAgenda('');

      showToast({
        title: 'Meeting Scheduled',
        description: `"${created.title}" scheduled successfully.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Scheduling Failed',
        description: err.message || 'Failed to create meeting',
        variant: 'error',
      });
    }
  };

  const handleUploadArtifact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeeting) return;
    try {
      await meetingService.uploadArtifact(selectedMeeting.id, {
        fileName: uploadFileName || 'meeting_recording.mp4',
        fileUrl: 'https://storage.supabase.co/recordings/' + (uploadFileName || 'meeting.mp4'),
        rawTranscript: uploadTranscript,
      });

      setShowUploadModal(false);
      showToast({
        title: 'Transcript Uploaded',
        description: 'Uploaded transcript saved. Triggering Meeting Agent analysis...',
        variant: 'success',
      });

      handleProcessMeeting(selectedMeeting.id, uploadTranscript);
    } catch (err: any) {
      showToast({
        title: 'Upload Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  // Filtered Meetings
  const filteredMeetings = (meetings || []).filter((m) => {
    if (!m) return false;
    const title = (m.title || (m as any).name || '').toLowerCase();
    const desc = (m.description || (m as any).agenda || '').toLowerCase();
    const query = (searchQuery || '').toLowerCase().trim();
    const matchesSearch = !query || title.includes(query) || desc.includes(query);
    const matchesCategory = selectedCategory === 'all' || m.meetingType === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || m.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories: { key: string; label: string }[] = [
    { key: 'all', label: 'All Categories' },
    { key: 'daily_standup', label: 'Daily Standup' },
    { key: 'sprint_planning', label: 'Sprint Planning' },
    { key: 'retrospective', label: 'Sprint Retrospective' },
    { key: 'technical_discussion', label: 'Technical Discussion' },
    { key: 'client_meeting', label: 'Client Meeting' },
    { key: 'project_review', label: 'Project Review' },
    { key: 'team_meeting', label: 'Team Meeting' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Meeting Intelligence Platform"
        description="Autonomous speech-to-text intelligence, technical decision synthesis, and human-in-the-loop task extraction powered by Gemini 1.5 Pro."
        badge={
          <Badge variant="cyan" size="sm" className="gap-1.5 py-1 px-3">
            <Bot className="w-3.5 h-3.5" /> Meeting Agent Active
          </Badge>
        }
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowUploadModal(true)}
              className="gap-2 border-slate-700 hover:border-cyan-500/50"
            >
              <Upload className="w-4 h-4 text-cyan-400" />
              Upload Audio / Transcript
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={() => setShowScheduleModal(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Schedule Meeting
            </Button>
          </div>
        }
      />

      {/* KPI METRICS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Total Meetings</div>
          <div className="text-2xl font-bold text-white tracking-tight">{analytics?.totalMeetings ?? 3}</div>
          <div className="text-[11px] text-cyan-400 mt-1 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Scheduled & synced
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Upcoming</div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">{analytics?.upcomingMeetings ?? 1}</div>
          <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" /> On calendar
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Completed</div>
          <div className="text-2xl font-bold text-purple-400 tracking-tight">{analytics?.completedMeetings ?? 2}</div>
          <div className="text-[11px] text-purple-400/80 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Transcribed & indexed
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Pending Approval</div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight">{analytics?.pendingActionItems ?? 3}</div>
          <div className="text-[11px] text-amber-400/80 mt-1 flex items-center gap-1">
            <Flame className="w-3 h-3" /> Requires sign-off
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Decisions Made</div>
          <div className="text-2xl font-bold text-cyan-400 tracking-tight">{analytics?.decisionsMade ?? 3}</div>
          <div className="text-[11px] text-cyan-400/80 mt-1 flex items-center gap-1">
            <FileText className="w-3 h-3" /> Architecture logged
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Avg Duration</div>
          <div className="text-2xl font-bold text-indigo-400 tracking-tight">{analytics?.averageDurationMinutes ?? 35}m</div>
          <div className="text-[11px] text-indigo-400/80 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Efficiency index
          </div>
        </GlassCard>
      </div>

      {/* NAVIGATION TABS */}
      <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
        <TabsList className="bg-slate-900/60 p-1 border border-slate-800 rounded-xl">
          <TabsTrigger value="hub" className="gap-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Video className="w-4 h-4" /> Meeting Hub ({filteredMeetings.length})
          </TabsTrigger>
          <TabsTrigger value="detail" className="gap-2 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
            <Sparkles className="w-4 h-4" /> AI Meeting Intelligence
          </TabsTrigger>
          <TabsTrigger value="action_items" className="gap-2 data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
            <CheckCheck className="w-4 h-4" /> Action Items & Task Approval
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
            <TrendingUp className="w-4 h-4" /> Meeting Analytics
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: MEETING HUB */}
        <TabsContent value="hub" className="space-y-4 mt-4">
          {/* Filters Bar */}
          <GlassCard className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[240px] flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search meetings by title, agenda, or transcript..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                {categories.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Statuses</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>
          </GlassCard>

          {/* Meetings List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMeetings.length === 0 ? (
              <GlassCard className="col-span-full p-8 text-center text-slate-400">
                <Video className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm">No meetings found matching your filter criteria.</p>
                <p className="text-xs text-slate-500 mt-1">Schedule a new meeting or click &quot;Upload Audio / Transcript&quot; above.</p>
              </GlassCard>
            ) : (
              filteredMeetings.map((meeting) => (
                <GlassCard 
                  key={meeting.id || Math.random().toString()} 
                  className={`p-5 flex flex-col justify-between transition-all cursor-pointer border ${
                    selectedMeeting?.id === meeting.id 
                      ? 'border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.15)] bg-slate-900/80' 
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                  onClick={() => handleSelectMeeting(meeting)}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge variant={
                        meeting?.meetingType === 'daily_standup' ? 'cyan' :
                        meeting?.meetingType === 'sprint_planning' ? 'purple' :
                        meeting?.meetingType === 'client_meeting' ? 'emerald' : 'default'
                      } size="sm">
                        {(meeting?.meetingType || 'MEETING').replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                      <Badge variant={meeting?.status === 'completed' ? 'emerald' : 'amber'} size="sm">
                        {(meeting?.status || 'scheduled').toUpperCase()}
                      </Badge>
                    </div>

                    <h3 className="text-base font-semibold text-white group-hover:text-cyan-400 transition-colors line-clamp-2 mb-2">
                      {meeting?.title || (meeting as any)?.name || 'Untitled Meeting'}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                      {meeting?.description || meeting?.agenda || 'No description provided.'}
                    </p>
                  </div>

                  <div className="border-t border-slate-800/80 pt-3 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {meeting?.scheduledAt ? new Date(meeting.scheduledAt).toLocaleDateString() : 'Upcoming'} • {meeting?.durationMinutes || 30}m
                      </span>
                      <span className="flex items-center gap-1.5 text-cyan-400 font-mono">
                        <Users className="w-3.5 h-3.5" />
                        {meeting?.participantsCount || (meeting?.participants || []).length || 4} participants
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {meeting?.rawTranscript ? (
                        <Badge variant="cyan" size="sm" className="text-[11px] gap-1">
                          <CheckCircle2 className="w-3 h-3 text-cyan-400" /> Transcript Ready
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">No transcript</span>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectMeeting(meeting);
                        }}
                        className="text-xs text-cyan-400 hover:text-cyan-300 gap-1 h-7 px-2"
                      >
                        Inspect <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        </TabsContent>

        {/* TAB 2: AI MEETING INTELLIGENCE DETAIL */}
        <TabsContent value="detail" className="space-y-6 mt-4">
          {selectedMeeting ? (
            <div className="space-y-6">
              {/* Meeting Banner */}
              <GlassCard className="p-6 border-slate-800">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="cyan" size="sm">
                        {(selectedMeeting.meetingType || 'MEETING').replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                      <Badge variant={selectedMeeting.status === 'completed' ? 'emerald' : 'amber'} size="sm">
                        {(selectedMeeting.status || 'scheduled').toUpperCase()}
                      </Badge>
                      {selectedMeeting.summary?.sentiment && (
                        <Badge variant="default" size="sm" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                          Sentiment: {String(selectedMeeting.summary.sentiment).toUpperCase()}
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-white">{selectedMeeting.title || (selectedMeeting as any)?.name || 'Untitled Meeting'}</h2>
                    <p className="text-sm text-slate-400">{selectedMeeting.description || selectedMeeting.agenda || 'No description provided.'}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                      <span>Scheduled: {selectedMeeting.scheduledAt ? new Date(selectedMeeting.scheduledAt).toLocaleString() : 'Upcoming'}</span>
                      <span>•</span>
                      <span>Duration: {selectedMeeting.durationMinutes || 30} minutes</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="gradient"
                      size="sm"
                      disabled={processingAi}
                      onClick={() => handleProcessMeeting(selectedMeeting.id)}
                      className="gap-2"
                    >
                      <Bot className={`w-4 h-4 ${processingAi ? 'animate-spin' : ''}`} />
                      {processingAi ? 'Processing Gemini AI...' : 'Re-run Meeting Agent'}
                    </Button>
                  </div>
                </div>
              </GlassCard>

              {/* Intelligence Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Cols: Summary & Decisions */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Executive Summary */}
                  <GlassCard className="p-6 border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-base font-semibold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                        Executive Summary
                      </h3>
                      <span className="text-xs text-slate-500 font-mono">Gemini 1.5 Pro</span>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-800/80">
                      {selectedMeeting.summary?.executiveSummary || 
                        'No executive summary compiled yet. Trigger "Run Meeting Agent" to digest the transcript.'}
                    </p>

                    {selectedMeeting.summary?.detailedSummary && (
                      <div className="mt-4 pt-4 border-t border-slate-800">
                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Detailed Notes</div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {selectedMeeting.summary.detailedSummary}
                        </p>
                      </div>
                    )}
                  </GlassCard>

                  {/* Key Decisions */}
                  <GlassCard className="p-6 border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-base font-semibold text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Key Architectural Decisions
                      </h3>
                      <Badge variant="cyan" size="sm">
                        {(selectedMeeting.decisions || []).length} Recorded
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      {(selectedMeeting.decisions && selectedMeeting.decisions.length > 0) ? (
                        selectedMeeting.decisions.map((dec, idx) => (
                          <div key={dec.id || idx} className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800 flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="purple" size="sm">{dec.category || 'General'}</Badge>
                                <Badge variant={dec.impactLevel === 'critical' ? 'destructive' : 'cyan'} size="sm">
                                  {(dec.impactLevel || 'medium').toUpperCase()}
                                </Badge>
                              </div>
                              <p className="text-sm text-slate-200">{dec.decisionText}</p>
                              {dec.decidedBy && (
                                <p className="text-xs text-slate-500">Decided by: {dec.decidedBy}</p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-slate-500 italic p-4 text-center">
                          No key decisions extracted for this meeting.
                        </div>
                      )}
                    </div>
                  </GlassCard>

                  {/* Risks & Blockers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <GlassCard className="p-5 border-amber-500/20 bg-amber-500/5">
                      <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm mb-3">
                        <AlertTriangle className="w-4 h-4" /> Detected Blockers
                      </div>
                      <div className="space-y-2">
                        {(selectedMeeting.summary?.blockers && selectedMeeting.summary.blockers.length > 0) ? (
                          selectedMeeting.summary.blockers.map((b, idx) => (
                            <div key={idx} className="text-xs text-amber-200/90 flex items-start gap-2">
                              <span>•</span> <span>{b}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-emerald-400/80 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> No active blockers detected.
                          </div>
                        )}
                      </div>
                    </GlassCard>

                    <GlassCard className="p-5 border-rose-500/20 bg-rose-500/5">
                      <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm mb-3">
                        <ShieldAlert className="w-4 h-4" /> Delivery Risks
                      </div>
                      <div className="space-y-2">
                        {(selectedMeeting.summary?.risks && selectedMeeting.summary.risks.length > 0) ? (
                          selectedMeeting.summary.risks.map((r, idx) => (
                            <div key={idx} className="text-xs text-rose-200/90 flex items-start gap-2">
                              <span>•</span> <span>{r}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-emerald-400/80 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> No critical delivery risks flagged.
                          </div>
                        )}
                      </div>
                    </GlassCard>
                  </div>
                </div>

                {/* Right Col: Transcript & Participants */}
                <div className="space-y-6">
                  {/* Participants Card */}
                  <GlassCard className="p-5 border-slate-800">
                    <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-cyan-400" />
                      Participants ({(selectedMeeting.participants || []).length})
                    </h4>
                    <div className="space-y-2.5">
                      {(selectedMeeting.participants || []).map((p, idx) => (
                        <div key={p.id || idx} className="flex items-center justify-between text-xs">
                          <div>
                            <span className="font-medium text-slate-200">{p.name}</span>
                            <span className="text-slate-500 block text-[11px]">{p.role}</span>
                          </div>
                          <Badge variant="cyan" size="sm">{p.attendanceStatus}</Badge>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  {/* Raw Transcript View */}
                  <GlassCard className="p-5 border-slate-800">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                        <FileText className="w-4 h-4 text-purple-400" />
                        Meeting Transcript
                      </h4>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowUploadModal(true)}
                        className="text-xs text-cyan-400 h-6 px-2"
                      >
                        Edit / Replace
                      </Button>
                    </div>

                    <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 max-h-72 overflow-y-auto text-xs text-slate-400 font-mono leading-relaxed space-y-2">
                      {selectedMeeting.rawTranscript ? (
                        selectedMeeting.rawTranscript.split('\n').map((line, idx) => (
                          <p key={idx} className={line.includes(':') ? 'text-slate-300' : 'text-slate-500'}>
                            {line}
                          </p>
                        ))
                      ) : (
                        <p className="text-slate-600 italic">No transcript uploaded for this meeting.</p>
                      )}
                    </div>
                  </GlassCard>
                </div>
              </div>
            </div>
          ) : (
            <GlassCard className="p-12 text-center text-slate-400">
              Select a meeting from the Meeting Hub to view AI intelligence.
            </GlassCard>
          )}
        </TabsContent>

        {/* TAB 3: ACTION ITEMS & HUMAN APPROVAL */}
        <TabsContent value="action_items" className="space-y-4 mt-4">
          <GlassCard className="p-4 border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCheck className="w-4 h-4 text-amber-400" />
                Human-in-the-Loop Task Approval Gate
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Meeting Agent recommendations require explicit human approval before being committed as real project backlog tickets.
              </p>
            </div>
          </GlassCard>

          {selectedMeeting ? (
            <div className="space-y-3">
              {(selectedMeeting.actionItems && selectedMeeting.actionItems.length > 0) ? (
                selectedMeeting.actionItems.map((item) => (
                  <GlassCard 
                    key={item.id} 
                    className={`p-5 border transition-all ${
                      item.status === 'converted' 
                        ? 'border-emerald-500/30 bg-emerald-500/5' 
                        : 'border-slate-800 hover:border-amber-500/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2.5">
                          <Badge variant={
                            item.priority === 'urgent' ? 'destructive' :
                            item.priority === 'high' ? 'amber' : 'cyan'
                          } size="sm">
                            {(item.priority || 'medium').toUpperCase()}
                          </Badge>

                          <Badge variant={item.status === 'converted' ? 'emerald' : 'default'} size="sm">
                            {item.status === 'converted' ? 'CONVERTED TO BACKLOG' : 'PENDING HUMAN APPROVAL'}
                          </Badge>

                          {item.convertedTaskId && (
                            <span className="text-xs font-mono text-emerald-400">
                              Ticket: {item.convertedTaskId}
                            </span>
                          )}
                        </div>

                        <h4 className="text-base font-semibold text-white">{item.taskTitle || 'Action Item'}</h4>
                        <p className="text-xs text-slate-400">{item.description}</p>

                        <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
                          <span className="flex items-center gap-1.5 text-cyan-400">
                            <Users className="w-3.5 h-3.5" /> Assignee: {item.assigneeName || 'Unassigned'}
                          </span>
                          {item.deadline && (
                            <span className="flex items-center gap-1.5 text-amber-400">
                              <Clock className="w-3.5 h-3.5" /> Target Deadline: {item.deadline}
                            </span>
                          )}
                        </div>

                        {item.acceptanceCriteria && item.acceptanceCriteria.length > 0 && (
                          <div className="pt-2">
                            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                              Acceptance Criteria:
                            </span>
                            <div className="space-y-1">
                              {item.acceptanceCriteria.map((ac, acIdx) => (
                                <div key={acIdx} className="text-xs text-slate-300 flex items-center gap-1.5">
                                  <Check className="w-3 h-3 text-cyan-400" /> {ac}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        {item.status !== 'converted' ? (
                          <Button
                            variant="gradient"
                            size="sm"
                            onClick={() => handleApproveActionItem(selectedMeeting.id, item.id)}
                            className="gap-2 shadow-lg shadow-cyan-500/20"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Approve & Convert to Backlog Task
                          </Button>
                        ) : (
                          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                            <CheckCheck className="w-4 h-4" /> Added to Backlog
                          </div>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                ))
              ) : (
                <GlassCard className="p-8 text-center text-slate-500">
                  No action items found for this meeting. Run AI processing to extract tasks.
                </GlassCard>
              )}
            </div>
          ) : (
            <GlassCard className="p-8 text-center text-slate-500">
              Select a meeting to view and approve action items.
            </GlassCard>
          )}
        </TabsContent>

        {/* TAB 4: MEETING ANALYTICS */}
        <TabsContent value="analytics" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <GlassCard className="p-6 border-slate-800">
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Action Item Conversion Rate
              </h4>
              <div className="text-3xl font-bold text-cyan-400 mt-3 mb-2">
                {analytics?.actionItemCompletionRatePct ?? 85}%
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Percentage of AI-extracted meeting action items approved and transitioned into sprint backlog tickets.
              </p>
              <div className="w-full bg-slate-800 rounded-full h-2 mt-4 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all" 
                  style={{ width: `${analytics?.actionItemCompletionRatePct ?? 85}%` }}
                />
              </div>
            </GlassCard>

            <GlassCard className="p-6 border-slate-800">
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-400" />
                Meeting Efficiency & Frequency
              </h4>
              <div className="text-3xl font-bold text-purple-400 mt-3 mb-2">
                {analytics?.averageDurationMinutes ?? 35} mins
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Average meeting length across standups, sprint reviews, and technical discussions.
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800 pt-3">
                <span>Daily Standup: 15-20m</span>
                <span>Planning: 45m</span>
              </div>
            </GlassCard>

            <GlassCard className="p-6 border-slate-800">
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Unresolved Blockers
              </h4>
              <div className="text-3xl font-bold text-amber-400 mt-3 mb-2">
                {analytics?.unresolvedBlockers ?? 1}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Blockers identified by the Meeting Agent currently requiring cross-functional mitigation.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-amber-400">
                <Flame className="w-3.5 h-3.5" /> High priority attention recommended
              </div>
            </GlassCard>
          </div>
        </TabsContent>
      </Tabs>

      {/* SCHEDULE MEETING MODAL */}
      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule New Engineering Meeting"
      >
        <form onSubmit={handleCreateMeeting} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Meeting Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Sprint 14 Architecture Review & pgvector RAG"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Meeting Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as MeetingCategoryType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="daily_standup">Daily Standup</option>
                <option value="sprint_planning">Sprint Planning</option>
                <option value="retrospective">Sprint Retrospective</option>
                <option value="technical_discussion">Technical Discussion</option>
                <option value="client_meeting">Client Meeting</option>
                <option value="project_review">Project Review</option>
                <option value="team_meeting">Team Meeting</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Duration (Minutes)</label>
              <input
                type="number"
                min="5"
                max="240"
                value={newDuration}
                onChange={(e) => setNewDuration(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={newScheduledAt}
              onChange={(e) => setNewScheduledAt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Description & Agenda</label>
            <textarea
              rows={3}
              placeholder="Outline objectives, expected outcomes, and discussion topics..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowScheduleModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm">
              Schedule Meeting
            </Button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD RECORDING / TRANSCRIPT MODAL */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Meeting Recording / Transcript"
      >
        <form onSubmit={handleUploadArtifact} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Recording File Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g., sprint14_architecture_audio.mp4"
              value={uploadFileName}
              onChange={(e) => setUploadFileName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Raw Meeting Transcript</label>
            <textarea
              rows={6}
              required
              placeholder="Paste speech-to-text transcript with speaker tags (e.g. 'Alex Rivera: We completed the RLS policies...')"
              value={uploadTranscript}
              onChange={(e) => setUploadTranscript(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm" className="gap-2">
              <Bot className="w-4 h-4" />
              Upload & Process with Gemini
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
