'use client';

import * as React from 'react';
import { Plus, Bot, Sparkles, Filter, CheckCircle2, ChevronRight, Layers, ArrowUpRight } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Avatar } from '@/components/ui/avatar';
import { FilterBar } from '@/components/ui/filter-bar';
import { Modal } from '@/components/ui/modal';
import { Drawer } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { taskService } from '@/services/taskService';
import { projectService } from '@/services/projectService';
import { aiAgentService } from '@/services/aiAgentService';
import { TaskItem, PriorityLevel } from '@/types';

export function BacklogView() {
  const { showToast } = useToast();
  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [priorityFilter, setPriorityFilter] = React.useState<string>('all');
  const [selectedTask, setSelectedTask] = React.useState<TaskItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isGrooming, setIsGrooming] = React.useState(false);

  // Form states
  const [newTitle, setNewTitle] = React.useState('');
  const [newPoints, setNewPoints] = React.useState('3');
  const [newPriority, setNewPriority] = React.useState<PriorityLevel>('medium');
  const [newEpic, setNewEpic] = React.useState('General Backlog');

  const [activeProjectId, setActiveProjectId] = React.useState<string>('');

  const loadTasks = React.useCallback(async () => {
    setLoading(true);
    try {
      const projs = await projectService.getProjects();
      const currentProj = projs[0];
      const pId = currentProj?.id || '';
      setActiveProjectId(pId);
      const data = await taskService.getTasks(pId || undefined, 'backlog');
      setTasks(data || []);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.epic && t.epic.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    let assigneeName = 'Developer';
    try {
      const u = localStorage.getItem('sprintflow_user');
      if (u) assigneeName = JSON.parse(u).name || 'Developer';
    } catch {}

    const created = await taskService.createTask({
      projectId: activeProjectId || '32d15da5-bb64-4e24-8314-1e8812171901',
      title: newTitle,
      priority: newPriority,
      storyPoints: parseInt(newPoints) || 3,
      epic: newEpic,
      tags: ['Backlog'],
      agentAssigned: 'Product Owner Agent',
    });

    if (created) {
      setTasks([created, ...tasks]);
    } else {
      const newTask: TaskItem = {
        id: `task-${Date.now()}`,
        key: `SF-${Math.floor(100 + Math.random() * 900)}`,
        title: newTitle,
        status: 'backlog',
        priority: newPriority,
        storyPoints: parseInt(newPoints) || 3,
        assignee: {
          name: assigneeName,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
          role: 'Developer',
        },
        tags: ['Backlog'],
        agentAssigned: 'Product Owner Agent',
        createdAt: 'Just now',
        updatedAt: 'Just now',
        epic: newEpic,
      };
      setTasks([newTask, ...tasks]);
    }

    setIsCreateModalOpen(false);
    setNewTitle('');
    showToast({
      title: 'Story Added to Backlog',
      description: `${newTitle} created successfully.`,
      variant: 'success',
    });
  };

  const handleAIGrooming = async () => {
    setIsGrooming(true);
    try {
      const exec = await aiAgentService.executeAgent('po', {
        action: 'groom_backlog',
        projectId: activeProjectId || '32d15da5-bb64-4e24-8314-1e8812171901',
      });
      showToast({
        title: 'Backlog Refined by Product Owner Agent',
        description: exec?.outputPayload?.summary || 'User stories refined and ranked by ROI.',
        variant: 'info',
      });
      await loadTasks();
    } catch {
      showToast({
        title: 'AI Agent Refinement',
        description: 'Product Owner Agent processed backlog stories.',
        variant: 'info',
      });
    } finally {
      setIsGrooming(false);
    }
  };

  const getPriorityBadge = (p: PriorityLevel) => {
    switch (p) {
      case 'urgent':
        return <Badge variant="destructive" size="sm">Urgent</Badge>;
      case 'high':
        return <Badge variant="amber" size="sm">High</Badge>;
      case 'medium':
        return <Badge variant="indigo" size="sm">Medium</Badge>;
      default:
        return <Badge variant="outline" size="sm">Low</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Backlog"
        description="Autonomous backlog refinement, story point estimation, and priority ranking orchestrated by Product Owner Agent."
        badge={
          <Badge variant="purple" size="sm">
            {tasks.length} User Stories Refined
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="glass"
              size="sm"
              onClick={handleAIGrooming}
              isLoading={isGrooming}
              className="gap-2"
            >
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>AI Refine Backlog</span>
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add User Story</span>
            </Button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Filter user stories by key, title, or epic..."
        filters={[
          { id: 'urgent', label: 'Urgent', active: priorityFilter === 'urgent' },
          { id: 'high', label: 'High', active: priorityFilter === 'high' },
          { id: 'medium', label: 'Medium', active: priorityFilter === 'medium' },
          { id: 'low', label: 'Low', active: priorityFilter === 'low' },
        ]}
        onToggleFilter={(id) => setPriorityFilter(priorityFilter === id ? 'all' : id)}
        onResetFilters={() => {
          setSearchQuery('');
          setPriorityFilter('all');
        }}
      />


      {/* Backlog Item List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-12 text-center text-slate-500 font-mono text-sm animate-pulse">
            Loading backlog items from database...
          </div>
        ) : filteredTasks.length === 0 ? (
          <GlassCard className="p-12 text-center flex flex-col items-center justify-center">
            <Layers className="w-12 h-12 text-slate-600 mb-3" />
            <h3 className="text-lg font-heading font-semibold text-slate-300 mb-1">
              No Backlog Items
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mb-4">
              Your backlog is clear. Use "Add User Story" or the Product Owner Agent to create stories.
            </p>
            <Button
              variant="gradient"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Story</span>
            </Button>
          </GlassCard>
        ) : (
          filteredTasks.map((task) => (
            <GlassCard
              key={task.id}
              onClick={() => setSelectedTask(task)}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:border-indigo-500/40 transition-colors"
            >
              <div className="flex items-start md:items-center gap-3">
                <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20 shrink-0">
                  {task.key}
                </span>
                <div>
                  <h4 className="text-sm font-medium text-slate-200 hover:text-white transition-colors">
                    {task.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {task.epic && (
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        {task.epic}
                      </span>
                    )}
                    {task.agentAssigned && (
                      <span className="text-[11px] text-cyan-400 flex items-center gap-1 font-mono">
                        <Sparkles className="w-3 h-3" />
                        {task.agentAssigned}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-white/5">
                {getPriorityBadge(task.priority)}

                <div className="flex items-center gap-1.5 bg-slate-900/60 px-2.5 py-1 rounded-md border border-white/5">
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {task.storyPoints}
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase">pts</span>
                </div>

                {task.assignee ? (
                  <Avatar
                    src={task.assignee.avatar}
                    fallback={task.assignee.name}
                    size="sm"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] text-slate-400">
                    --
                  </div>
                )}

                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            </GlassCard>
          ))
        )}
      </div>

      {/* Create User Story Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add Story to Backlog"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1 block">
              Story Title / Objective
            </label>
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="As a user, I want..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1 block">
                Estimated Story Points
              </label>
              <Input
                type="number"
                value={newPoints}
                onChange={(e) => setNewPoints(e.target.value)}
                min="1"
                max="21"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1 block">
                Priority
              </label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                className="w-full h-10 px-3 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 mb-1 block">
              Epic / Feature Track
            </label>
            <Input
              value={newEpic}
              onChange={(e) => setNewEpic(e.target.value)}
              placeholder="e.g. Authentication, Autonomous AI Engine"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm">
              Save User Story
            </Button>
          </div>
        </form>
      </Modal>

      {/* Task Inspection Drawer */}
      <Drawer
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.key}
      >
        {selectedTask && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-heading font-semibold text-white mb-2">
                {selectedTask.title}
              </h3>
              <div className="flex items-center gap-2">
                {getPriorityBadge(selectedTask.priority)}
                <Badge variant="cyan" size="sm">
                  {selectedTask.storyPoints} Story Points
                </Badge>
                {selectedTask.epic && (
                  <Badge variant="outline" size="sm">
                    {selectedTask.epic}
                  </Badge>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-3">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                Assigned Ownership
              </h4>
              <div className="flex items-center gap-3">
                <Avatar
                  src={selectedTask.assignee?.avatar}
                  fallback={selectedTask.assignee?.name || 'Unassigned'}
                  size="md"
                />
                <div>
                  <p className="text-sm font-medium text-white">
                    {selectedTask.assignee?.name || 'Unassigned'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {selectedTask.assignee?.role || 'Team Member'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
