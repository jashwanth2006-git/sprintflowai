'use client';

import * as React from 'react';
import {
  Plus,
  Bot,
  CheckCircle2,
  GitPullRequest,
  Zap,
  MoreHorizontal,
  LayoutGrid,
  List,
  BarChart2,
  Search,
  Filter,
  Sparkles,
  Calendar,
  AlertCircle,
  MessageSquare,
  CheckSquare,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { TaskItem, TaskStatus, PriorityLevel, PresenceUser } from '@/types';
import { taskService } from '@/services/taskService';
import { projectService } from '@/services/projectService';
import { RealtimeManager, ConnectionState } from '@/services/realtimeManager';
import { TeamPresenceBar } from './TeamPresenceBar';
import { TaskDetailDrawer } from './TaskDetailDrawer';
import { SprintAnalyticsView } from './SprintAnalyticsView';
import { cn } from '@/lib/utils';

const COLUMNS: { id: TaskStatus; label: string; color: string; border: string; accent: string }[] = [
  { id: 'backlog', label: 'Backlog', color: 'bg-slate-900/40', border: 'border-slate-800', accent: 'from-slate-500 to-slate-700' },
  { id: 'todo', label: 'To Do', color: 'bg-indigo-950/20', border: 'border-indigo-500/20', accent: 'from-indigo-500 to-blue-600' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-blue-950/20', border: 'border-blue-500/20', accent: 'from-blue-500 to-cyan-500' },
  { id: 'in_review', label: 'In Review', color: 'bg-purple-950/20', border: 'border-purple-500/20', accent: 'from-purple-500 to-pink-500' },
  { id: 'done', label: 'Done', color: 'bg-emerald-950/20', border: 'border-emerald-500/20', accent: 'from-emerald-500 to-teal-500' },
];

export function KanbanBoard() {
  const { showToast } = useToast();

  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<'board' | 'list' | 'analytics'>('board');

  // Search & Filtering
  const [searchQuery, setSearchQuery] = React.useState('');
  const [priorityFilter, setPriorityFilter] = React.useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = React.useState<string | null>(null);

  // Drag and Drop State
  const [draggedTaskId, setDraggedTaskId] = React.useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = React.useState<TaskStatus | null>(null);

  // Modals & Drawers
  const [selectedTask, setSelectedTask] = React.useState<TaskItem | null>(null);
  const [isNewTaskOpen, setIsNewTaskOpen] = React.useState(false);
  const [targetColumn, setTargetColumn] = React.useState<TaskStatus>('todo');

  // Form states for New Task
  const [newTitle, setNewTitle] = React.useState('');
  const [newDescription, setNewDescription] = React.useState('');
  const [newPoints, setNewPoints] = React.useState('3');
  const [newPriority, setNewPriority] = React.useState<PriorityLevel>('medium');
  const [newAssigneeName, setNewAssigneeName] = React.useState('Alex Rivera');

  // Realtime & Presence State
  const [presenceUsers, setPresenceUsers] = React.useState<PresenceUser[]>([]);
  const [connectionState, setConnectionState] = React.useState<ConnectionState>('connecting');
  const realtimeRef = React.useRef<RealtimeManager | null>(null);

  const [currentProjectId, setCurrentProjectId] = React.useState<string>('');

  // Fetch initial tasks
  const loadTasks = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const projs = await projectService.getProjects();
      const currentProj = projs[0];
      if (currentProj) {
        setCurrentProjectId(currentProj.id);
        const data = await taskService.getTasks(currentProj.id);
        setTasks(data);
      } else {
        const data = await taskService.getTasks();
        setTasks(data);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadTasks();

    // Initialize Supabase Realtime
    const manager = new RealtimeManager('p-1');
    realtimeRef.current = manager;

    manager.subscribe(
      {
        onTaskChange: ({ eventType, new: newTask, old: oldTask }) => {
          if (eventType === 'INSERT' && newTask) {
            setTasks((prev) => [newTask, ...prev.filter((t) => t.id !== newTask.id)]);
          } else if (eventType === 'UPDATE' && newTask) {
            setTasks((prev) => prev.map((t) => (t.id === newTask.id ? { ...t, ...newTask } : t)));
          } else if (eventType === 'DELETE' && oldTask) {
            setTasks((prev) => prev.filter((t) => t.id !== oldTask.id));
          }
        },
        onPresenceSync: (users) => {
          setPresenceUsers(users);
        },
        onConnectionChange: (state) => {
          setConnectionState(state);
        },
      },
      {
        userId: 'usr-1',
        name: 'Alex Rivera',
        role: 'Staff AI Engineer',
      }
    );

    return () => {
      manager.unsubscribe();
    };
  }, [loadTasks]);

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    if (dragOverColumn === colId) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetCol: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetCol) {
      setDraggedTaskId(null);
      return;
    }

    // 1. Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetCol, updatedAt: new Date().toISOString() } : t))
    );
    setDraggedTaskId(null);

    // 2. Broadcast to peers via Supabase Realtime
    realtimeRef.current?.broadcastTaskMove(task, targetCol);

    // 3. Persist to Backend API
    try {
      await taskService.updateTaskStatus(taskId, targetCol);
      showToast({
        title: 'Task Moved',
        description: `${task.key} transitioned to ${targetCol.replace('_', ' ').toUpperCase()}.`,
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Sync Warning',
        description: 'Failed to persist status change. Reverting to previous state.',
        variant: 'error',
      });
      loadTasks();
    }
  };

  // Create Task Handler
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created = await taskService.createTask({
      projectId: currentProjectId || '32d15da5-bb64-4e24-8314-1e8812171901',
      title: newTitle.trim(),
      description: newDescription.trim() || 'Created from Kanban board.',
      status: targetColumn,
      priority: newPriority,
      storyPoints: parseInt(newPoints) || 3,
      assignee: {
        name: newAssigneeName,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
        role: 'Developer',
      },
      tags: ['Kanban'],
    });

    if (created) {
      setTasks((prev) => [created, ...prev]);
      realtimeRef.current?.broadcastTaskUpdate(created);
      setIsNewTaskOpen(false);
      setNewTitle('');
      setNewDescription('');
      showToast({
        title: 'Task Created',
        description: `${created.key} added to ${targetColumn.replace('_', ' ').toUpperCase()} column.`,
        variant: 'success',
      });
    }
  };

  // Filter Tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.tags || []).some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchesAssignee = !assigneeFilter || t.assignee?.name === assigneeFilter;

    return matchesSearch && matchesPriority && matchesAssignee;
  });

  const getPriorityBadge = (priority: PriorityLevel) => {
    switch (priority) {
      case 'urgent':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30">Urgent</span>;
      case 'high':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">High</span>;
      case 'medium':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Medium</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-500/20 text-slate-300 border border-slate-500/30">Low</span>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interactive Kanban & Real-Time Collaboration"
        description="Drag-and-drop agentic sprint execution board with live Supabase WebSocket synchronization, team presence, and AI copilots."
        badge={
          <Badge variant="cyan" size="sm">
            Sprint 14 Interactive Board
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2">
            {/* View Switcher */}
            <div className="flex items-center bg-slate-900/80 border border-white/10 rounded-xl p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'board' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Board</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('analytics')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'analytics' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Burndown</span>
              </button>
            </div>

            <Button
              variant="gradient"
              size="sm"
              onClick={() => {
                setTargetColumn('todo');
                setIsNewTaskOpen(true);
              }}
              className="gap-2 shadow-lg shadow-indigo-950/50"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </Button>
          </div>
        }
      />

      {/* Module 4: Live Team Presence & Sync Bar */}
      <TeamPresenceBar
        presenceUsers={presenceUsers}
        connectionState={connectionState}
        selectedAssigneeFilter={assigneeFilter}
        onSelectAssigneeFilter={setAssigneeFilter}
      />

      {/* Search and Filters Bar */}
      <div className="glass-panel p-3.5 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search tickets by title, key (SF-101), tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8 text-xs"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-8 px-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {(searchQuery || priorityFilter !== 'all' || assigneeFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPriorityFilter('all');
                setAssigneeFilter(null);
              }}
              className="text-xs text-slate-400 hover:text-white underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* VIEW 1: INTERACTIVE KANBAN BOARD (DRAG AND DROP) */}
      {viewMode === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start overflow-x-auto pb-6">
          {COLUMNS.map((column) => {
            const columnTasks = filteredTasks.filter((t) => t.status === column.id);
            const isColumnDragOver = dragOverColumn === column.id;

            return (
              <div
                key={column.id}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={(e) => handleDragLeave(e, column.id)}
                onDrop={(e) => handleDrop(e, column.id)}
                className={cn(
                  'rounded-3xl p-3.5 border flex flex-col gap-3 min-w-[260px] transition-all duration-200',
                  column.color,
                  isColumnDragOver ? 'ring-2 ring-indigo-500/60 bg-indigo-500/10 border-indigo-500/40' : column.border
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08] px-1">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-bold text-xs text-white uppercase tracking-wider">
                      {column.label}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                      {columnTasks.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTargetColumn(column.id);
                      setIsNewTaskOpen(true);
                    }}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title={`Add ticket to ${column.label}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Tasks List */}
                <div className="space-y-3 min-h-[220px]">
                  {columnTasks.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 text-xs font-mono border border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center gap-1">
                      <span>No tickets</span>
                      <span className="text-[10px] text-slate-600">Drag card here</span>
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const isDragging = draggedTaskId === task.id;
                      const completedCount = (task.subtasks || []).filter((s) => s.completed).length;
                      const totalSub = (task.subtasks || []).length;

                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onClick={() => setSelectedTask(task)}
                          className={cn(
                            'glass-panel rounded-2xl p-4 border border-white/10 hover:border-indigo-500/50 hover:shadow-xl transition-all duration-200 cursor-grab active:cursor-grabbing group select-none relative overflow-hidden',
                            isDragging ? 'opacity-30 scale-95 border-indigo-500 ring-2 ring-indigo-500/40' : ''
                          )}
                        >
                          {/* Accent bar for priority */}
                          {task.priority === 'urgent' && (
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-500 to-amber-500" />
                          )}

                          {/* Top Row: Key, Points & Priority */}
                          <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                            <span className="text-indigo-400 font-bold">{task.key}</span>
                            <div className="flex items-center gap-1.5">
                              {getPriorityBadge(task.priority)}
                              <span className="bg-slate-900 border border-white/10 px-1.5 py-0.5 rounded text-[10px] text-slate-300 font-bold">
                                {task.storyPoints} pts
                              </span>
                            </div>
                          </div>

                          {/* Title */}
                          <h5 className="font-heading font-semibold text-xs text-white leading-snug mb-2 group-hover:text-indigo-200 transition-colors">
                            {task.title}
                          </h5>

                          {/* Pull Request Badge */}
                          {task.pullRequest && (
                            <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 mb-2">
                              <GitPullRequest className="w-3 h-3" />
                              <span>PR {task.pullRequest}</span>
                            </div>
                          )}

                          {/* Subtask checklist progress preview */}
                          {totalSub > 0 && (
                            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-3">
                              <CheckSquare className="w-3 h-3 text-slate-500" />
                              <span>{completedCount}/{totalSub} criteria</span>
                            </div>
                          )}

                          {/* Footer: Assignee & Agent Badge */}
                          <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {task.assignee ? (
                                <div className="flex items-center gap-1.5">
                                  <Avatar
                                    src={task.assignee.avatar}
                                    fallback={task.assignee.name}
                                    size="xs"
                                  />
                                  <span className="text-[10px] text-slate-400 font-mono truncate max-w-[85px]">
                                    {task.assignee.name.split(' ')[0]}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-500 italic">Unassigned</span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {task.agentAssigned && (
                                <span
                                  className="w-5 h-5 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400"
                                  title={`Assigned to ${task.agentAssigned}`}
                                >
                                  <Bot className="w-3 h-3" />
                                </span>
                              )}
                              {task.commentsCount ? (
                                <span className="flex items-center gap-0.5 text-[10px] text-slate-400 font-mono">
                                  <MessageSquare className="w-3 h-3" />
                                  <span>{task.commentsCount}</span>
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Column Quick Add */}
                <button
                  type="button"
                  onClick={() => {
                    setTargetColumn(column.id);
                    setIsNewTaskOpen(true);
                  }}
                  className="w-full py-2 rounded-2xl border border-dashed border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.03] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Card</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: LIST VIEW */}
      {viewMode === 'list' && (
        <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Points</th>
                <th className="py-3 px-4">Assignee</th>
                <th className="py-3 px-4">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredTasks.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => setSelectedTask(t)}
                  className="hover:bg-white/[0.02] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-bold text-indigo-400">{t.key}</td>
                  <td className="py-3 px-4 font-semibold text-white max-w-xs truncate">{t.title}</td>
                  <td className="py-3 px-4 capitalize font-mono text-slate-300">{t.status.replace('_', ' ')}</td>
                  <td className="py-3 px-4">{getPriorityBadge(t.priority)}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-200">{t.storyPoints} pts</td>
                  <td className="py-3 px-4">
                    {t.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar src={t.assignee.avatar} fallback={t.assignee.name} size="xs" />
                        <span className="text-slate-300 truncate">{t.assignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-slate-500 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-400">{t.dueDate || 'Sprint closure'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* VIEW 3: SPRINT BURNDOWN ANALYTICS VIEW */}
      {viewMode === 'analytics' && <SprintAnalyticsView tasks={tasks} />}

      {/* Module 3: Detailed Task Drawer / Modal */}
      <TaskDetailDrawer
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onTaskUpdated={(updated) => {
          setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
          realtimeRef.current?.broadcastTaskUpdate(updated);
        }}
        onTaskDeleted={(taskId) => {
          setTasks((prev) => prev.filter((t) => t.id !== taskId));
          taskService.deleteTask(taskId);
          showToast({ title: 'Task Deleted', description: 'Ticket removed from board.', variant: 'success' });
        }}
      />

      {/* Create Task Modal */}
      <Modal
        isOpen={isNewTaskOpen}
        onClose={() => setIsNewTaskOpen(false)}
        title="Add Ticket to Kanban Board"
        description={`Creating card in ${targetColumn.replace('_', ' ').toUpperCase()} column.`}
        maxWidth="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsNewTaskOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" size="sm" onClick={handleCreateTask} disabled={!newTitle.trim()}>
              Create Card
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">
              Task Title <span className="text-rose-400">*</span>
            </label>
            <Input
              placeholder="e.g. Integrate Supabase WebSocket Realtime listener"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">Description</label>
            <textarea
              rows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Technical context and acceptance scope..."
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Story Points</label>
              <select
                value={newPoints}
                onChange={(e) => setNewPoints(e.target.value)}
                className="w-full h-9 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white font-mono font-bold focus:outline-none focus:border-indigo-500"
              >
                {[1, 2, 3, 5, 8, 13, 21].map((pts) => (
                  <option key={pts} value={pts}>
                    {pts} pts
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                className="w-full h-9 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500 capitalize"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Initial Column</label>
              <select
                value={targetColumn}
                onChange={(e) => setTargetColumn(e.target.value as TaskStatus)}
                className="w-full h-9 px-3 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:border-indigo-500 capitalize"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
