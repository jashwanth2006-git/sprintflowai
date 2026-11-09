'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import {
  Building2,
  ChevronDown,
  Plus,
  Settings,
  Check,
  FolderKanban,
  Users,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { workspaceService } from '@/services/workspaceService';
import { Workspace } from '@/types';
import { cn } from '@/lib/utils';

export function WorkspaceSwitcher() {
  const pathname = usePathname();
  const [isAdminRole, setIsAdminRole] = React.useState<boolean>(() => {
    if (pathname.startsWith('/dashboard/admin')) return true;
    if (typeof window !== 'undefined') {
      try {
        const u = JSON.parse(localStorage.getItem('sprintflow_user') || '{}');
        return u.role === 'admin';
      } catch {
        return false;
      }
    }
    return false;
  });

  React.useEffect(() => {
    const checkRole = () => {
      if (pathname.startsWith('/dashboard/admin')) {
        setIsAdminRole(true);
        return;
      }
      try {
        const u = JSON.parse(localStorage.getItem('sprintflow_user') || '{}');
        setIsAdminRole(u.role === 'admin');
      } catch {
        setIsAdminRole(false);
      }
    };
    checkRole();
    window.addEventListener('sprintflow-role-change', checkRole);
    window.addEventListener('storage', checkRole);
    return () => {
      window.removeEventListener('sprintflow-role-change', checkRole);
      window.removeEventListener('storage', checkRole);
    };
  }, [pathname]);

  const { showToast } = useToast();
  const [workspaces, setWorkspaces] = React.useState<Workspace[]>([]);
  const [activeWsId, setActiveWsId] = React.useState<string>('ws-1');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  // Create form state
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [cadence, setCadence] = React.useState(2);
  const [visibility, setVisibility] = React.useState<'team' | 'private' | 'public'>('team');
  const [saving, setSaving] = React.useState(false);

  const loadWorkspaces = React.useCallback(async () => {
    if (!isAdminRole) return;
    const list = await workspaceService.getWorkspaces();
    setWorkspaces(list);
    const active = workspaceService.getActiveWorkspaceId();
    if (active && list.some((w) => w.id === active)) {
      setActiveWsId(active);
    } else if (list.length > 0) {
      setActiveWsId(list[0].id);
      workspaceService.setActiveWorkspaceId(list[0].id);
    }
  }, [isAdminRole]);

  React.useEffect(() => {
    if (!isAdminRole) return;
    loadWorkspaces();

    const handleWsChange = (e: any) => {
      if (e.detail?.workspaceId) {
        setActiveWsId(e.detail.workspaceId);
      }
    };
    window.addEventListener('workspace-changed', handleWsChange);
    return () => window.removeEventListener('workspace-changed', handleWsChange);
  }, [isAdminRole, loadWorkspaces]);

  if (!isAdminRole || !pathname.startsWith('/dashboard/admin')) {
    return null;
  }

  const currentWs = workspaces.find((w) => w.id === activeWsId) || workspaces[0];

  const handleSelectWorkspace = (ws: Workspace) => {
    setActiveWsId(ws.id);
    workspaceService.setActiveWorkspaceId(ws.id);
    showToast({
      title: 'Workspace Switched',
      description: `Active context set to "${ws.name}".`,
      variant: 'info',
    });
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      const created = await workspaceService.createWorkspace({
        name: name.trim(),
        description: description.trim(),
        defaultSprintCadence: cadence,
        visibility,
      });

      await loadWorkspaces();
      handleSelectWorkspace(created);
      setIsCreateOpen(false);
      setName('');
      setDescription('');
      showToast({
        title: 'Workspace Created',
        description: `Workspace "${created.name}" is now ready.`,
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to create workspace.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWs) return;

    setSaving(true);
    try {
      await workspaceService.updateWorkspace(currentWs.id, {
        name: currentWs.name,
        description: currentWs.description,
        settings: currentWs.settings,
      });
      await loadWorkspaces();
      setIsSettingsOpen(false);
      showToast({
        title: 'Settings Saved',
        description: 'Workspace configuration updated successfully.',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Error',
        description: 'Failed to update workspace settings.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!currentWs) return;
    if (workspaces.length <= 1) {
      showToast({
        title: 'Action Denied',
        description: 'Cannot delete the only remaining workspace.',
        variant: 'warning',
      });
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to permanently delete workspace "${currentWs.name}"? All associated projects will be removed.`);
    if (!confirmDelete) return;

    await workspaceService.deleteWorkspace(currentWs.id);
    await loadWorkspaces();
    setIsSettingsOpen(false);
    showToast({
      title: 'Workspace Deleted',
      description: `Workspace "${currentWs.name}" was removed.`,
      variant: 'info',
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-1.5 rounded-full border glass-panel bg-slate-900/80 hover:bg-slate-800/90 text-xs font-semibold text-white transition-all focus:outline-none cursor-pointer">
          <div className="w-4 h-4 rounded-md bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Building2 className="w-2.5 h-2.5" />
          </div>
          <span className="hidden md:inline text-slate-400 font-normal">Workspace:</span>
          <span className="max-w-[130px] sm:max-w-[170px] truncate text-white font-medium">
            {currentWs ? currentWs.name : 'Loading...'}
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-64 glass-panel border-white/10 bg-[#0B0F19]/95 backdrop-blur-2xl text-slate-200 shadow-2xl p-1.5 z-50">
          <DropdownMenuLabel className="text-[11px] text-slate-400 font-mono px-2 py-1.5">
            Switch Workspace
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-white/10 my-1" />

          <DropdownMenuGroup>
            {workspaces.map((ws) => {
              const isSelected = ws.id === currentWs?.id;
              return (
                <DropdownMenuItem
                  key={ws.id}
                  onClick={() => handleSelectWorkspace(ws)}
                  className="flex items-center justify-between cursor-pointer hover:bg-white/[0.08] focus:bg-white/[0.08] text-xs py-2 px-2.5 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={cn(
                      'w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-mono font-bold border',
                      isSelected ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40' : 'bg-white/[0.04] text-slate-400 border-white/10'
                    )}>
                      {ws.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <span className={cn('block truncate font-medium text-xs', isSelected ? 'text-white font-bold' : 'text-slate-300')}>
                        {ws.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
                        <FolderKanban className="w-2.5 h-2.5" /> {ws.projectsCount || 0} projects
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-2" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="bg-white/10 my-1" />

          <DropdownMenuItem
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 cursor-pointer text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 text-xs py-2 px-2.5 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Workspace</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white hover:bg-white/[0.08] text-xs py-2 px-2.5 rounded-lg"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Workspace Settings & Access</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Workspace Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Engineering Workspace"
        description="Initialize an isolated multi-project agile container with custom cadence and AI agent governance."
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={handleCreateWorkspace}
              disabled={!name.trim() || saving}
            >
              {saving ? 'Creating...' : 'Create Workspace'}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4 py-1 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-200">Workspace Name *</label>
            <Input
              placeholder="e.g. Acme Cloud Engineering"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-200">Description</label>
            <textarea
              rows={3}
              placeholder="Primary purpose, architectural focus, and engineering mandate..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Default Sprint Cadence</label>
              <select
                value={cadence}
                onChange={(e) => setCadence(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 rounded-xl h-10 px-3 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value={1}>1 Week (High Velocity)</option>
                <option value={2}>2 Weeks (Standard Scrum)</option>
                <option value={3}>3 Weeks (Enterprise)</option>
                <option value={4}>4 Weeks (Monthly Release)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Visibility</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as any)}
                className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 rounded-xl h-10 px-3 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="team">Team (All workspace members)</option>
                <option value="private">Private (Restricted invite-only)</option>
                <option value="public">Public (Open organization)</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Workspace Settings Modal */}
      {currentWs && (
        <Modal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          title={`Workspace Settings: ${currentWs.name}`}
          description="Configure cadence, AI agent permissions, member access, and governance policies."
          maxWidth="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteWorkspace}
                className="text-rose-400 border-rose-500/30 hover:bg-rose-500/10 text-xs"
              >
                Delete Workspace
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsSettingsOpen(false)}>
                  Cancel
                </Button>
                <Button variant="gradient" size="sm" onClick={handleSaveSettings} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Configuration'}
                </Button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Workspace Name</label>
              <Input
                value={currentWs.name}
                onChange={(e) => setWorkspaces(workspaces.map((w) => (w.id === currentWs.id ? { ...w, name: e.target.value } : w)))}
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-200">Description</label>
              <textarea
                rows={2}
                value={currentWs.description}
                onChange={(e) => setWorkspaces(workspaces.map((w) => (w.id === currentWs.id ? { ...w, description: e.target.value } : w)))}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
              <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                AI Autonomy & Governance Controls
              </span>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-white font-medium block">Autonomous Sprint Refinement</span>
                  <span className="text-[11px] text-slate-400">Allow AI agents to suggest story points and flag slippages.</span>
                </div>
                <input
                  type="checkbox"
                  checked={currentWs.settings.allowAiAutonomy}
                  onChange={(e) =>
                    setWorkspaces(
                      workspaces.map((w) =>
                        w.id === currentWs.id
                          ? { ...w, settings: { ...w.settings, allowAiAutonomy: e.target.checked } }
                          : w
                      )
                    )
                  }
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                <div>
                  <span className="text-white font-medium block">Automated Slippage Warnings</span>
                  <span className="text-[11px] text-slate-400">Trigger real-time alert notifications when velocity slips &gt;15%.</span>
                </div>
                <input
                  type="checkbox"
                  checked={currentWs.settings.notifyOnSlippage}
                  onChange={(e) =>
                    setWorkspaces(
                      workspaces.map((w) =>
                        w.id === currentWs.id
                          ? { ...w, settings: { ...w.settings, notifyOnSlippage: e.target.checked } }
                          : w
                      )
                    )
                  }
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-2 border-t border-white/[0.06]">
              <span>Created on: {currentWs.createdAt}</span>
              <span>Owner: {currentWs.owner.name}</span>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

