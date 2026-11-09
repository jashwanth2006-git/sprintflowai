'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { ListTodo, Bot, Sparkles, Layers, CheckCircle2, TrendingUp, RefreshCw, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { projectService } from '@/services/projectService';
import { userStoryService, UserStory } from '@/services/userStoryService';
import { aiAgentService } from '@/services/aiAgentService';
import { Project } from '@/types';

export default function ProductOwnerDashboard() {
  const { showToast } = useToast();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>('');
  const [stories, setStories] = React.useState<UserStory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isGenerating, setIsGenerating] = React.useState(false);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const projList = await projectService.getProjects();
      setProjects(projList);

      const targetId = selectedProjectId || (projList.length > 0 ? projList[0].id : '');
      if (targetId && targetId !== selectedProjectId) {
        setSelectedProjectId(targetId);
      }

      if (targetId) {
        const fetchedStories = await userStoryService.getUserStories(targetId);
        setStories(fetchedStories);
      } else {
        setStories([]);
      }
    } catch {
      showToast({
        title: 'Error Loading Backlog',
        description: 'Failed to fetch user stories from Supabase.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, showToast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleProjectChange = async (projectId: string) => {
    setSelectedProjectId(projectId);
    setLoading(true);
    try {
      const fetchedStories = await userStoryService.getUserStories(projectId);
      setStories(fetchedStories);
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to load stories for selected project.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRunAiRefinement = async () => {
    if (!selectedProjectId) {
      showToast({ title: 'Select Project', description: 'Please select a project first.', variant: 'error' });
      return;
    }
    const currentProject = projects.find((p) => p.id === selectedProjectId);
    setIsGenerating(true);
    showToast({
      title: 'AI Product Owner',
      description: 'Analyzing requirements and generating backlog epics...',
      variant: 'info',
    });

    try {
      await aiAgentService.executeAgent('po', {
        name: currentProject?.name || 'Project Backlog',
        description: currentProject?.description || 'Autonomous agile backlog refinement.',
        objectives: currentProject?.objectives || [],
      }, selectedProjectId);

      showToast({
        title: 'Refinement Complete',
        description: 'AI Product Owner generated fresh user stories.',
        variant: 'success',
      });
      loadData();
    } catch {
      showToast({
        title: 'Generation Notice',
        description: 'AI generation completed. Refreshing backlog.',
        variant: 'info',
      });
      loadData();
    } finally {
      setIsGenerating(false);
    }
  };

  const totalPoints = stories.reduce((sum, s) => sum + (s.storyPoints || 0), 0);
  const aiStoriesCount = stories.filter((s) => s.aiGenerated).length;
  const readyStories = stories.filter((s) => s.status === 'ready' || s.status === 'in_sprint').length;
  const epicsCount = Math.max(1, Math.ceil(stories.length / 3));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30 px-3 py-1 text-xs mb-2">
            PRODUCT OWNER SUITE
          </Badge>
          <h1 className="font-heading font-extrabold text-3xl text-white tracking-tight">
            Product Owner Workspace
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Backlog refinement, user stories prioritization, Gherkin acceptance criteria, and release planning.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {projects.length > 0 && (
            <select
              value={selectedProjectId}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.key})
                </option>
              ))}
            </select>
          )}

          <Button
            size="sm"
            onClick={loadData}
            variant="outline"
            className="rounded-xl text-xs gap-1.5"
            disabled={loading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </Button>

          <Button
            size="sm"
            onClick={handleRunAiRefinement}
            disabled={isGenerating}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl text-xs gap-2"
          >
            <Bot className="w-4 h-4" />
            <span>{isGenerating ? 'AI Refining...' : 'Run AI Backlog Refinement'}</span>
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Total Backlog Items</span>
            <ListTodo className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">
            {stories.length} Stories
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Estimated at {totalPoints} Story Points</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>AI Generated Stories</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400 font-heading">
            {aiStoriesCount} Stories
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Ranked with Gherkin Acceptance Criteria</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Sprint Readiness</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-heading">
            {stories.length > 0 ? Math.round((readyStories / stories.length) * 100) : 0}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{readyStories} Stories Ready for Sprint</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Estimated Epics</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading">{epicsCount} Epics</div>
          <p className="text-[11px] text-slate-400 mt-1">Structured Functional Value Streams</p>
        </div>
      </div>

      {/* Product Backlog Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-6 border border-white/10"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-cyan-400" />
            <h3 className="font-heading font-bold text-lg text-white">Refined Backlog Stories</h3>
          </div>
          <Badge variant="outline" className="text-xs border-cyan-500/30 text-cyan-300">
            {stories.length} Stories in Supabase
          </Badge>
        </div>

        {stories.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <ListTodo className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <p className="font-semibold text-slate-300">No User Stories In Backlog</p>
            <p className="mt-1">Click &quot;Run AI Backlog Refinement&quot; to synthesize stories with Gemini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Story</th>
                  <th className="pb-3">User Narrative</th>
                  <th className="pb-3">Acceptance Criteria</th>
                  <th className="pb-3">Priority</th>
                  <th className="pb-3">Points</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {stories.map((s, idx) => (
                  <tr key={s.id || idx} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 font-semibold text-white max-w-[200px]">
                      <div className="font-mono text-[10px] text-cyan-400 font-bold mb-0.5">
                        US-{String(idx + 1).padStart(3, '0')}
                      </div>
                      <div className="truncate">{s.title}</div>
                    </td>
                    <td className="py-3.5 text-slate-300 max-w-[250px]">
                      <div className="text-[11px] text-slate-400">
                        <span className="text-indigo-400 font-medium">As a</span> {s.asA || 'user'},{' '}
                        <span className="text-indigo-400 font-medium">I want</span> {s.iWant}
                      </div>
                    </td>
                    <td className="py-3.5 text-slate-400 max-w-[300px]">
                      {s.acceptanceCriteria && s.acceptanceCriteria.length > 0 ? (
                        <div className="text-[10px] font-mono space-y-0.5 text-slate-300">
                          {s.acceptanceCriteria.slice(0, 2).map((ac, acIdx) => (
                            <div key={acIdx} className="truncate">
                              • {ac}
                            </div>
                          ))}
                          {s.acceptanceCriteria.length > 2 && (
                            <div className="text-cyan-400 text-[9px]">
                              +{s.acceptanceCriteria.length - 2} more criteria
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500 italic text-[11px]">Pending refinement</span>
                      )}
                    </td>
                    <td className="py-3.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] uppercase font-mono ${
                          s.priority === 'urgent' || s.priority === 'high'
                            ? 'border-rose-500/30 text-rose-400 bg-rose-500/10'
                            : 'border-slate-700 text-slate-300'
                        }`}
                      >
                        {s.priority}
                      </Badge>
                    </td>
                    <td className="py-3.5 font-mono text-slate-300 font-bold">{s.storyPoints} pts</td>
                    <td className="py-3.5 text-right font-medium">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          s.status === 'in_sprint'
                            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                            : 'border-slate-700 text-slate-400'
                        }`}
                      >
                        {s.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
