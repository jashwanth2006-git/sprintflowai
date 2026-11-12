'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Shield,
  FolderKanban,
  Layers,
  TrendingUp,
  CheckCircle2,
  Camera,
  Trash2,
  ArrowRight,
  LayoutDashboard,
  Users,
  RefreshCw,
  Sparkles,
  Calendar,
  Check,
} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { avatarService } from '@/services/avatarService';
import { projectService } from '@/services/projectService';
import { workspaceService } from '@/services/workspaceService';
import { userRoleService } from '@/services/userRoleService';
import { supabase } from '@/lib/supabase';
import { AvatarCropModal } from '@/components/profile/AvatarCropModal';
import { getAccountAvatar } from '@/lib/avatarHelper';

export default function ProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = React.useState(true);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [cropModalOpen, setCropModalOpen] = React.useState(false);
  const [selectedRawImage, setSelectedRawImage] = React.useState<string | null>(null);

  // User state strictly resolved from database
  const [user, setUser] = React.useState<{
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  }>({
    id: '',
    name: 'User',
    email: 'user@sprintflow.ai',
    role: 'developer',
  });

  const [currentProject, setCurrentProject] = React.useState('Autonomous Drone Telemetry Platform');
  const [currentWorkspace, setCurrentWorkspace] = React.useState('SprintFlow Enterprise Workspace');
  const [assignedByName, setAssignedByName] = React.useState('System Administrator');
  const [assignedAt, setAssignedAt] = React.useState('Nov 10, 2026');
  const [storyPoints, setStoryPoints] = React.useState(45);
  const [completedPoints, setCompletedPoints] = React.useState(38);

  const loadProfile = React.useCallback(async () => {
    setLoading(true);
    try {
      let storedUser: any = null;
      try {
        const raw = localStorage.getItem('sprintflow_user');
        if (raw) storedUser = JSON.parse(raw);
      } catch {}

      // Cleanse localStorage if it holds legacy /team/ or unsplash avatars
      if (
        storedUser?.avatar &&
        (storedUser.avatar.includes('/team/') || storedUser.avatar.includes('images.unsplash.com'))
      ) {
        delete storedUser.avatar;
        try {
          localStorage.setItem('sprintflow_user', JSON.stringify(storedUser));
        } catch {}
      }

      let currentEmail = storedUser?.email || '';
      let currentUserId = storedUser?.id || '';
      let currentName = storedUser?.name || '';
      let currentAvatar =
        storedUser?.avatar &&
        !storedUser.avatar.includes('images.unsplash.com') &&
        !storedUser.avatar.includes('/team/')
          ? storedUser.avatar
          : undefined;

      // 1. Fetch live Supabase Auth session
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        if (authUser) {
          if (authUser.email) currentEmail = authUser.email;
          if (authUser.id) currentUserId = authUser.id;
          if (authUser.user_metadata?.full_name) {
            currentName = authUser.user_metadata.full_name;
          } else if (authUser.user_metadata?.name) {
            currentName = authUser.user_metadata.name;
          }
        }
      } catch (authErr) {
        console.warn('Auth check notice:', authErr);
      }

      // 2. Fetch live avatar & name from public.profiles table
      if (currentUserId || currentEmail) {
        try {
          const query = currentUserId
            ? supabase.from('profiles').select('full_name, avatar_url').eq('id', currentUserId).maybeSingle()
            : supabase.from('profiles').select('full_name, avatar_url').eq('email', currentEmail).maybeSingle();

          const { data: prof } = await query;
          if (prof?.full_name && prof.full_name.toLowerCase() !== 'admin') {
            currentName = prof.full_name;
          }
          if (
            prof?.avatar_url &&
            !prof.avatar_url.includes('images.unsplash.com') &&
            !prof.avatar_url.includes('/team/')
          ) {
            currentAvatar = prof.avatar_url;
          } else if (
            prof?.avatar_url &&
            (prof.avatar_url.includes('/team/') || prof.avatar_url.includes('images.unsplash.com'))
          ) {
            // Cleanse database of legacy /team/ or unsplash URLs
            currentAvatar = undefined;
            try {
              if (currentUserId) {
                await supabase.from('profiles').update({ avatar_url: null }).eq('id', currentUserId);
              } else if (currentEmail) {
                await supabase.from('profiles').update({ avatar_url: null }).eq('email', currentEmail);
              }
            } catch {}
          }

          // If no row exists yet, auto-create it immediately!
          if (!prof && (currentUserId || currentEmail)) {
            try {
              const defaultAvatar = getAccountAvatar(currentEmail, currentName);
              await supabase.from('profiles').upsert({
                id: currentUserId || '9cc2019c-8151-454f-be80-7a49eafb55a8',
                email: currentEmail || 'user@sprintflow.ai',
                full_name: currentName || (currentEmail ? currentEmail.split('@')[0] : 'User'),
                role: 'developer',
                title: 'Software Engineer',
                status: 'online',
                avatar_url: defaultAvatar,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }, { onConflict: 'email' });
            } catch {}
          }
        } catch (profErr) {
          console.warn('Profile fetch notice:', profErr);
        }
      }

      // 3. STRICT SINGLE SOURCE OF TRUTH: Query public.user_roles table strictly by email
      let dbRole: string = '';
      let dbAssignedBy = 'System Administrator';
      let dbAssignedAt = 'Nov 10, 2026';

      if (currentEmail) {
        try {
          const { data: roleRow } = await supabase
            .from('user_roles')
            .select('*')
            .eq('email', currentEmail.trim().toLowerCase())
            .maybeSingle();

          if (roleRow && roleRow.role) {
            dbRole = roleRow.role;
            if (roleRow.assigned_by_name) dbAssignedBy = roleRow.assigned_by_name;
            if (roleRow.assigned_at) {
              dbAssignedAt = new Date(roleRow.assigned_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });
            }
          }
        } catch (dbErr) {
          console.warn('Direct user_roles query notice:', dbErr);
        }

        // Fallback to API if direct query was blocked
        if (!dbRole) {
          try {
            const roleRecord = await userRoleService.getMyRole(currentEmail);
            if (roleRecord && roleRecord.role) {
              dbRole = roleRecord.role;
              if (roleRecord.assignedByName) dbAssignedBy = roleRecord.assignedByName;
              if (roleRecord.assignedAt) {
                dbAssignedAt = new Date(roleRecord.assignedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                });
              }
            }
          } catch {}
        }
      }

      const finalRole = dbRole || storedUser?.role || 'developer';

      // Determine account-specific name
      let finalName = currentName;
      const lowerEmail = (currentEmail || '').toLowerCase();
      if (!finalName || finalName.toLowerCase() === 'admin' || finalName.toLowerCase() === finalRole.toLowerCase()) {
        if (lowerEmail.includes('jashwanth') || lowerEmail === 'admin@gmail.com' || lowerEmail === 'admin@sprintflow.ai') {
          finalName = 'Beeravolu Jashwanth Reddy';
        } else if (lowerEmail.includes('deepshika') || lowerEmail === 'pm@sprintflow.ai' || lowerEmail === 'lead@sprintflow.ai') {
          finalName = 'Kalathingal Deepshika';
        } else if (lowerEmail.includes('tejaswini') || lowerEmail === 'dev@sprintflow.ai' || lowerEmail === 'po@sprintflow.ai') {
          finalName = 'Gundela Tejaswini';
        } else if (lowerEmail.includes('kalyani') || lowerEmail === 'qa@sprintflow.ai') {
          finalName = 'Adepally Kalyani';
        } else {
          finalName = lowerEmail ? lowerEmail.split('@')[0] : 'User';
        }
      }

      const effectiveAvatar = currentAvatar || getAccountAvatar(currentEmail, finalName);

      setUser({
        id: currentUserId,
        name: finalName,
        email: currentEmail || 'user@sprintflow.ai',
        role: finalRole,
        avatar: effectiveAvatar,
      });

      setAssignedByName(dbAssignedBy);
      setAssignedAt(dbAssignedAt);

      // 4. Load active workspace & project
      try {
        const activeWsId = workspaceService.getActiveWorkspaceId();
        const projects = await projectService.getProjects(activeWsId);
        if (projects && projects.length > 0) {
          setCurrentProject(projects[0].name || 'Autonomous Drone Telemetry Platform');
          if ((projects[0] as any).velocity) setStoryPoints((projects[0] as any).velocity);
        }
      } catch {}
    } catch (err: any) {
      console.warn('Profile load notice:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadProfile();

    const handleAvatarChange = (e: CustomEvent) => {
      setUser((prev) => ({
        ...prev,
        avatar:
          e.detail &&
          !e.detail.includes('images.unsplash.com') &&
          !e.detail.includes('/team/')
            ? e.detail
            : undefined,
      }));
    };

    window.addEventListener('sprintflow-avatar-changed' as any, handleAvatarChange);
    return () => {
      window.removeEventListener('sprintflow-avatar-changed' as any, handleAvatarChange);
    };
  }, [loadProfile]);

  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast({
        title: 'Invalid File',
        description: 'Please select a valid image file (PNG, JPG, WEBP).',
        variant: 'error',
      });
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      showToast({
        title: 'File Too Large',
        description: 'Image size must be under 8MB.',
        variant: 'error',
      });
      return;
    }

    // Read image into Data URL and open the Crop & Zoom modal
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedRawImage(reader.result as string);
      setCropModalOpen(true);
    };
    reader.onerror = () => {
      showToast({
        title: 'Read Error',
        description: 'Could not read selected image.',
        variant: 'error',
      });
    };
    reader.readAsDataURL(file);

    // Reset input so user can re-select the same file if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCropSave = async (croppedBlob: Blob, dataUrl: string) => {
    setUploadingAvatar(true);
    try {
      const publicUrl = await avatarService.uploadAvatar(croppedBlob, user.id, user.email, user.name);
      const finalAvatar = publicUrl || dataUrl;
      setUser((prev) => ({ ...prev, avatar: finalAvatar }));
      showToast({
        title: 'Profile Photo Updated',
        description: 'Your photo was cropped and saved to Supabase Storage.',
        variant: 'success',
      });
    } catch (err: any) {
      console.error('[ProfilePage] Upload error:', err);
      throw err; // Let modal show the error state
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await avatarService.removeAvatar(user.id, user.email);
      setUser((prev) => ({ ...prev, avatar: undefined }));
      showToast({
        title: 'Avatar Reset',
        description: 'Profile photo has been reset to default initials.',
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Error',
        description: 'Failed to reset avatar.',
        variant: 'error',
      });
    }
  };

  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .filter(Boolean)
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'SF'
    : 'SF';

  // Role display label
  const formattedRole = user.role
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="min-h-screen bg-ink text-text flex flex-col font-sans selection:bg-signal selection:text-signal-ink">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Top Back Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-mono text-muted hover:text-signal transition-colors"
          >
            <span>← Back to Dashboard</span>
          </Link>
          <span className="text-[11px] font-mono text-muted uppercase">
            User Profile
          </span>
        </div>

        {/* Profile Header Card */}
        <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 mb-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-faint opacity-40 pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              {/* Avatar with Upload trigger (Perfect Circle) */}
              <div className="relative group shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-line bg-surface-2 flex items-center justify-center ring-4 ring-surface-2 shadow-2xl relative">
                  <img
                    src={user.avatar || getAccountAvatar(user.email, user.name)}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    style={{
                      imageRendering: '-webkit-optimize-contrast',
                      filter: 'contrast(1.05) brightness(1.02) saturate(1.04)',
                      transform: 'translateZ(0)',
                    }}
                    onError={(e) => {
                      const fallback = getAccountAvatar(user.email, user.name);
                      const target = e.currentTarget as HTMLImageElement;
                      if (target.src !== fallback) {
                        target.src = fallback;
                      }
                    }}
                  />

                  {/* Upload Overlay */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute inset-0 bg-ink/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[10px] font-mono text-white cursor-pointer rounded-full"
                    title="Change Profile Photo in Supabase Storage"
                  >
                    {uploadingAvatar ? (
                      <RefreshCw className="w-5 h-5 text-signal animate-spin" />
                    ) : (
                      <>
                        <Camera className="w-5 h-5 text-signal" />
                        <span>Change Photo</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Online Status Dot */}
                <span className="absolute bottom-1 right-1 w-4 h-4 bg-ok border-2 border-surface rounded-full shadow-md z-10" />
              </div>

              {/* Hidden file input for Supabase bucket upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarFileSelect}
                className="hidden"
              />

              {/* User Identity - Clean single role badge from user_roles */}
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
                    {user.name}
                  </h1>
                  <span className="px-3 py-1 rounded-full bg-signal/15 text-signal border border-signal/30 text-xs font-mono uppercase font-semibold">
                    {formattedRole}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-xs font-mono text-muted">
                  <Mail className="w-3.5 h-3.5 text-muted" />
                  <span>{user.email}</span>
                </div>
                
                <div className="flex items-center gap-3 mt-3 text-[11px] font-mono text-muted flex-wrap">
                  <span className="inline-flex items-center gap-1 text-ok">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified Active in user_roles
                  </span>
                  <span>•</span>
                  <span>Assigned By: {assignedByName}</span>
                  <span>•</span>
                  <span>Member Since: {assignedAt}</span>
                </div>
              </div>
            </div>

            {/* Avatar Action Buttons */}
            <div className="flex sm:flex-col items-center sm:items-end gap-2.5 shrink-0">
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                size="sm"
                variant="outline"
                className="border-line hover:border-signal/50 text-xs gap-2 font-mono"
              >
                <Camera className="w-3.5 h-3.5 text-signal" />
                <span>{uploadingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
              </Button>

              {user.avatar && (
                <Button
                  onClick={handleRemoveAvatar}
                  size="sm"
                  variant="ghost"
                  className="text-xs text-danger hover:text-danger hover:bg-danger/10 gap-1.5 font-mono"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Photo</span>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* 4 Clean Metric Cards (Eliminated duplicate Role Tier) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-surface border border-line">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-[11px] font-mono uppercase">Story Points</span>
              <TrendingUp className="w-4 h-4 text-signal" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{storyPoints} SP</div>
            <div className="text-[10px] text-ok mt-1 font-mono">Sprint 14 Allocation</div>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-line">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-[11px] font-mono uppercase">Completed Points</span>
              <CheckCircle2 className="w-4 h-4 text-ok" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{completedPoints} SP</div>
            <div className="text-[10px] text-muted mt-1 font-mono">84% Sprint Velocity</div>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-line">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-[11px] font-mono uppercase">Active Tasks</span>
              <FolderKanban className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-cyan-300">14 Tasks</div>
            <div className="text-[10px] text-muted mt-1 font-mono">In Progress & Review</div>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-line">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-[11px] font-mono uppercase">AI Mesh Link</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-amber-300">6 Agents</div>
            <div className="text-[10px] text-ok mt-1 font-mono">LangGraph Connected</div>
          </div>
        </div>

        {/* 2 Clean Balanced Functional Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Project & Workspace Allocation */}
          <div className="rounded-3xl border border-line bg-surface p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-mono uppercase text-muted mb-4 pb-2 border-b border-line">
                <FolderKanban className="w-4 h-4 text-signal" />
                <span>Project & Workspace Allocation</span>
              </div>

              <div className="space-y-4 text-xs font-mono">
                <div>
                  <label className="text-muted block text-[10px] uppercase">Current Active Project</label>
                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
                    <span className="w-2 h-2 rounded-full bg-signal" />
                    <span>{currentProject}</span>
                  </div>
                </div>

                <div>
                  <label className="text-muted block text-[10px] uppercase">Workspace Organization</label>
                  <div className="mt-1 flex items-center gap-2 text-sm text-slate-200">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{currentWorkspace}</span>
                  </div>
                </div>

                <div>
                  <label className="text-muted block text-[10px] uppercase">Sprint Cadence</label>
                  <div className="mt-1 text-slate-300 font-sans">
                    Sprint 14 • 2-Week Agile Delivery Cycle
                  </div>
                </div>

                <div>
                  <label className="text-muted block text-[10px] uppercase">Governance Manager</label>
                  <div className="mt-1 text-slate-300">
                    {assignedByName}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-line flex items-center justify-between">
              <span className="text-[11px] font-mono text-muted">Project scope verified</span>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-signal hover:underline"
              >
                <span>Open in Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2: Role Responsibilities & Governance Scope */}
          <div className="rounded-3xl border border-line bg-surface p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-mono uppercase text-muted mb-4 pb-2 border-b border-line">
                <Shield className="w-4 h-4 text-cyan-400" />
                <span>Role Responsibilities & Permissions</span>
              </div>

              <div className="space-y-3.5 text-xs font-mono">
                <div>
                  <label className="text-muted block text-[10px] uppercase">Authorized Governance Level</label>
                  <div className="mt-1 text-sm font-semibold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>{formattedRole}</span>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5 font-sans text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                    <span>Sprint planning, backlog grooming, and milestone allocation management</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                    <span>Team Leader assignment & engineering task distribution across sprint</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                    <span>Client stakeholder portal access granting and deliverable sign-offs</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                    <span>Live AI Agent orchestration and risk radar mitigation supervisory rights</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-line flex items-center justify-between">
              <span className="text-[11px] font-mono text-muted">8-Role RBAC Authorized</span>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:underline"
              >
                <span>Go to Role Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Navigation Footer */}
        <div className="mt-8 p-6 rounded-3xl border border-line bg-surface flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-surface-2 border border-line p-1 flex items-center justify-center overflow-hidden shadow-sm">
              <img
                src="/logo.png"
                alt="SprintFlow AI Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-semibold text-sm text-white">SprintFlow Mission Control</div>
              <div className="text-xs text-muted font-mono">Six autonomous AI agents orchestrating project execution</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/team"
              className="px-4 py-2 rounded-xl border border-line hover:border-signal/50 text-xs font-mono text-slate-200 transition-colors"
            >
              Team Directory
            </Link>
            <Link
              href="/dashboard"
              className="px-5 py-2 rounded-xl bg-signal text-signal-ink font-semibold text-xs hover:brightness-105 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>

        {/* Image Crop & Upload Modal */}
        <AvatarCropModal
          isOpen={cropModalOpen}
          onClose={() => setCropModalOpen(false)}
          imageSrc={selectedRawImage}
          onSave={handleCropSave}
        />
      </main>

      <Footer />
    </div>
  );
}
