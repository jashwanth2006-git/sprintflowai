'use client';

import * as React from 'react';
import {
  X,
  Bot,
  Sparkles,
  ShieldAlert,
  Zap,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Calendar,
  Layers,
  MessageSquare,
  Send,
  User,
  AlertTriangle,
  RefreshCw,
  GitPullRequest,
  Check,
  Clock,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { TaskItem, TaskStatus, PriorityLevel, TaskComment } from '@/types';
import { taskService } from '@/services/taskService';

const MOCK_ASSIGNEES = [
  { id: 'usr-1', name: 'Alex Rivera', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', role: 'Staff AI Engineer' },
  { id: 'usr-2', name: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100', role: 'Principal Architect' },
  { id: 'usr-3', name: 'Marcus Chen', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100', role: 'QA Lead' },
  { id: 'usr-4', name: 'Devon Vance', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100', role: 'Infra Lead' },
  { id: 'usr-5', name: 'Sarah Jenkins', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100', role: 'Technical Program Manager' },
];

export interface TaskDetailDrawerProps {
  task: TaskItem | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated: (updatedTask: TaskItem) => void;
  onTaskDeleted: (taskId: string) => void;
}

export function TaskDetailDrawer({
  task,
  isOpen,
  onClose,
  onTaskUpdated,
  onTaskDeleted,
}: TaskDetailDrawerProps) {
  const { showToast } = useToast();

  const [currentTask, setCurrentTask] = React.useState<TaskItem | null>(task);
  const [activeTab, setActiveTab] = React.useState<'details' | 'comments' | 'ai'>('details');
  const [comments, setComments] = React.useState<TaskComment[]>([]);
  const [newComment, setNewComment] = React.useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = React.useState('');
  const [isAiLoading, setIsAiLoading] = React.useState(false);
  const [aiReport, setAiReport] = React.useState<any>(null);

  React.useEffect(() => {
    setCurrentTask(task);
    if (task) {
      taskService.getComments(task.id).then(setComments);
    }
  }, [task]);

  if (!currentTask) return null;

  // Handle Updates
  const handleUpdate = async (updates: Partial<TaskItem>) => {
    const updated = { ...currentTask, ...updates, updatedAt: new Date().toISOString() };
    setCurrentTask(updated);
    onTaskUpdated(updated);
    await taskService.updateTask(currentTask.id, updates);
  };

  // Subtask Toggle
  const toggleSubtask = (subtaskId: string) => {
    const updatedSubtasks = (currentTask.subtasks || []).map((sub) =>
      sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
    );
    handleUpdate({ subtasks: updatedSubtasks });
  };

  // Add Subtask
  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub = {
      id: `sub-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    const updatedSubtasks = [...(currentTask.subtasks || []), newSub];
    handleUpdate({ subtasks: updatedSubtasks });
    setNewSubtaskTitle('');
  };

  // Add Comment
  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const saved = await taskService.addComment(currentTask.id, newComment.trim());
    if (saved) {
      setComments((prev) => [...prev, saved]);
      setNewComment('');
      showToast({
        title: 'Comment Posted',
        description: 'Your note was recorded on the task timeline.',
        variant: 'success',
      });
    }
  };

  // AI Assistance Actions
  const handleAiAction = async (agentId: 'po' | 'sm' | 'risk', action: any) => {
    setIsAiLoading(true);
    setAiReport(null);
    try {
      const output = await taskService.requestAiTaskAssistance(currentTask, agentId, action);
      if (output) {
        setAiReport({ agentId, action, output });
        setActiveTab('ai');

        // Apply suggestions if applicable
        if (action === 'generate_acceptance_criteria' && output.generatedStories?.[0]?.scenario) {
          const newSubtask = {
            id: `sub-${Date.now()}`,
            title: output.generatedStories[0].scenario,
            completed: false,
          };
          handleUpdate({ subtasks: [...(currentTask.subtasks || []), newSubtask] });
        } else if (action === 'recommend_points' && output.priorityScore) {
          handleUpdate({ storyPoints: Math.min(output.priorityScore > 80 ? 8 : 5, 13) });
        }

        showToast({
          title: 'AI Action Completed',
          description: output.summary || 'Generated actionable task suggestions.',
          variant: 'success',
        });
      }
    } catch {
      showToast({
        title: 'AI Assistance Error',
        description: 'Could not connect to Railway AI Engine.',
        variant: 'error',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const completedSubtasks = (currentTask.subtasks || []).filter((s) => s.completed).length;
  const totalSubtasks = (currentTask.subtasks || []).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${currentTask.key}: ${currentTask.title}`}
      description="Inspect task lifecycle, collaborate via real-time comments, and apply AI agent enhancements."
      maxWidth="xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onTaskDeleted(currentTask.id);
              onClose();
            }}
            className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Ticket</span>
          </Button>

          <Button variant="outline" size="sm" onClick={onClose}>
            Done & Save
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'details'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Ticket Specifications
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('comments')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'comments'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Discussion ({comments.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                : 'text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Copilot & Risk</span>
          </button>
        </div>

        {/* Tab 1: Ticket Details */}
        {activeTab === 'details' && (
          <div className="space-y-5">
            {/* Metadata Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Status</label>
                <select
                  value={currentTask.status}
                  onChange={(e) => handleUpdate({ status: e.target.value as TaskStatus })}
                  className="w-full h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Priority</label>
                <select
                  value={currentTask.priority}
                  onChange={(e) => handleUpdate({ priority: e.target.value as PriorityLevel })}
                  className="w-full h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500 capitalize"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Story Points</label>
                <select
                  value={currentTask.storyPoints}
                  onChange={(e) => handleUpdate({ storyPoints: parseInt(e.target.value) })}
                  className="w-full h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500 font-mono font-bold"
                >
                  {[1, 2, 3, 5, 8, 13, 21].map((pts) => (
                    <option key={pts} value={pts}>
                      {pts} pts
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Assignee</label>
                <select
                  value={currentTask.assignee?.id || 'usr-1'}
                  onChange={(e) => {
                    const found = MOCK_ASSIGNEES.find((m) => m.id === e.target.value);
                    if (found) handleUpdate({ assignee: found });
                  }}
                  className="w-full h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500 truncate"
                >
                  {MOCK_ASSIGNEES.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.role.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Description & Context</label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAiAction('po', 'refine_description')}
                  disabled={isAiLoading}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 h-6 px-2 gap-1"
                >
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>PO: Refine Text</span>
                </Button>
              </div>
              <textarea
                rows={4}
                value={currentTask.description || ''}
                onChange={(e) => handleUpdate({ description: e.target.value })}
                placeholder="Provide technical background, architecture constraints, and dependencies..."
                className="w-full p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors leading-relaxed"
              />
            </div>

            {/* Subtasks / Acceptance Criteria Checklist */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Acceptance Criteria & Subtasks
                  </span>
                  <Badge variant="outline" size="sm" className="font-mono text-[10px]">
                    {completedSubtasks}/{totalSubtasks} Completed
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAiAction('po', 'generate_acceptance_criteria')}
                  disabled={isAiLoading}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 h-6 px-2 gap-1"
                >
                  <Bot className="w-3 h-3 text-cyan-400" />
                  <span>PO: Generate Gherkin</span>
                </Button>
              </div>

              {/* Progress bar */}
              {totalSubtasks > 0 && (
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                  />
                </div>
              )}

              {/* Subtask items */}
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(currentTask.subtasks || []).map((sub) => (
                  <div
                    key={sub.id}
                    onClick={() => toggleSubtask(sub.id)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 text-xs transition-colors cursor-pointer group"
                  >
                    <div className="text-indigo-400 shrink-0">
                      {sub.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                      )}
                    </div>
                    <span
                      className={`leading-tight flex-1 ${
                        sub.completed ? 'line-through text-slate-500' : 'text-slate-200'
                      }`}
                    >
                      {sub.title}
                    </span>
                  </div>
                ))}
              </div>

              {/* Add subtask input */}
              <form onSubmit={handleAddSubtask} className="flex items-center gap-2 pt-1">
                <Input
                  placeholder="Add criteria or subtask..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  className="text-xs h-8"
                />
                <Button type="submit" variant="outline" size="sm" className="h-8 text-xs shrink-0">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Comments & Discussion */}
        {activeTab === 'comments' && (
          <div className="space-y-4">
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs font-mono border border-dashed border-white/5 rounded-2xl">
                  No discussion comments yet. Be the first to post an update or question!
                </div>
              ) : (
                comments.map((comm) => (
                  <div
                    key={comm.id}
                    className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={comm.author.avatar}
                          fallback={comm.author.name}
                          size="xs"
                        />
                        <span className="font-heading font-semibold text-white">
                          {comm.author.name}
                        </span>
                        {comm.authorType === 'ai_agent' && (
                          <Badge variant="cyan" size="sm" className="text-[9px] py-0 px-1.5">
                            AI Agent
                          </Badge>
                        )}
                      </div>
                      <span className="text-slate-500 font-mono text-[10px]">
                        {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 pl-7 leading-relaxed">
                      {comm.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Comment Post Box */}
            <form onSubmit={handleSendComment} className="flex items-center gap-2 pt-2 border-t border-white/10">
              <Input
                placeholder="Write a comment or mention @Alex..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="text-xs"
              />
              <Button type="submit" variant="gradient" size="sm" disabled={!newComment.trim()} className="gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </Button>
            </form>
          </div>
        )}

        {/* Tab 3: AI Copilot & Risk Analysis */}
        {activeTab === 'ai' && (
          <div className="space-y-4">
            {/* Quick AI Trigger Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAiAction('po', 'recommend_points')}
                disabled={isAiLoading}
                className="text-xs h-auto py-2.5 flex flex-col items-center gap-1 border-indigo-500/20 hover:border-indigo-500/50"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-white">PO: Recommend Points</span>
                <span className="text-[10px] text-slate-400">Fibonacci estimation</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAiAction('sm', 'detect_blockers')}
                disabled={isAiLoading}
                className="text-xs h-auto py-2.5 flex flex-col items-center gap-1 border-purple-500/20 hover:border-purple-500/50"
              >
                <Zap className="w-4 h-4 text-purple-400" />
                <span className="font-semibold text-white">SM: Triage Blockers</span>
                <span className="text-[10px] text-slate-400">Identify roadblocks</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAiAction('risk', 'assess_slippage')}
                disabled={isAiLoading}
                className="text-xs h-auto py-2.5 flex flex-col items-center gap-1 border-rose-500/20 hover:border-rose-500/50"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <span className="font-semibold text-white">Risk: Slippage Radar</span>
                <span className="text-[10px] text-slate-400">Deadline threat %</span>
              </Button>
            </div>

            {/* AI Report Card */}
            {isAiLoading ? (
              <div className="p-8 rounded-2xl glass-panel border border-white/5 text-center flex flex-col items-center justify-center">
                <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin mb-2" />
                <p className="text-xs text-slate-300 font-medium">Communicating with Railway AI Engine & Gemini...</p>
              </div>
            ) : aiReport ? (
              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-indigo-400" />
                    <span className="font-heading font-bold text-xs text-white">
                      Autonomous Intelligence Report
                    </span>
                  </div>
                  <Badge variant="cyan" size="sm" className="font-mono text-[10px]">
                    Gemini 1.5 Pro
                  </Badge>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed font-normal">
                  {aiReport.output?.summary || JSON.stringify(aiReport.output)}
                </p>

                {aiReport.output?.threat_level && (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Calculated Slippage Probability:</span>
                    <span className="text-emerald-400 font-bold">
                      {Math.round((aiReport.output.slippage_probability || 0.08) * 100)}% (Low)
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 rounded-2xl glass-panel border border-white/5 text-center text-xs text-slate-400">
                Click any of the autonomous copilot actions above to run AI intelligence models against this ticket.
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

