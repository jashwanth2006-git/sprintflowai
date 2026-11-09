import { supabase } from '@/lib/supabase';
import { PresenceUser, TaskItem, TaskStatus } from '@/types';

export type ConnectionState = 'connected' | 'connecting' | 'disconnected';

export interface RealtimeHandlers {
  onTaskChange?: (payload: { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new?: TaskItem; old?: { id: string } }) => void;
  onPresenceSync?: (users: PresenceUser[]) => void;
  onBroadcast?: (event: string, payload: any) => void;
  onConnectionChange?: (state: ConnectionState) => void;
}

export class RealtimeManager {
  private channelName: string;
  private channel: any = null;
  private handlers: RealtimeHandlers = {};
  private activeUsers: Map<string, PresenceUser> = new Map();
  private connectionState: ConnectionState = 'connecting';
  private heartbeatTimer: any = null;

  constructor(projectId: string = 'p-1') {
    this.channelName = `project:${projectId}:kanban`;
  }

  public subscribe(handlers: RealtimeHandlers, currentUser?: Partial<PresenceUser>) {
    this.handlers = handlers;
    this.updateConnection('connecting');

    try {
      this.channel = supabase.channel(this.channelName, {
        config: {
          broadcast: { self: false },
          presence: { key: currentUser?.userId || 'usr-anon' },
        },
      });

      // 1. Listen to broadcast messages (peer drag-and-drop sync)
      this.channel.on('broadcast', { event: 'kanban_event' }, ({ payload }: any) => {
        if (this.handlers.onBroadcast) {
          this.handlers.onBroadcast(payload.type, payload.data);
        }
        if (payload.type === 'TASK_MOVED' && this.handlers.onTaskChange) {
          this.handlers.onTaskChange({
            eventType: 'UPDATE',
            new: payload.data,
          });
        }
      });

      // 2. Listen to PostgreSQL Realtime Changes on Tasks Table
      this.channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload: any) => {
          if (this.handlers.onTaskChange) {
            this.handlers.onTaskChange({
              eventType: payload.eventType,
              new: payload.new,
              old: payload.old,
            });
          }
        }
      );

      // 3. Supabase Presence Tracking
      this.channel.on('presence', { event: 'sync' }, () => {
        const presenceState = this.channel.presenceState();
        const users: PresenceUser[] = [];

        Object.values(presenceState).forEach((presences: any) => {
          presences.forEach((p: any) => {
            if (p.user) users.push(p.user);
          });
        });

        if (this.handlers.onPresenceSync) {
          this.handlers.onPresenceSync(users.length > 0 ? users : this.getDefaultPresence());
        }
      });

      // Subscribe channel
      this.channel.subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          this.updateConnection('connected');

          // Track current user presence
          if (currentUser) {
            await this.channel.track({
              user: {
                userId: currentUser.userId || 'usr-1',
                name: currentUser.name || 'Alex Rivera',
                avatar: currentUser.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                role: currentUser.role || 'Staff AI Engineer',
                status: 'online',
                lastSeen: new Date().toISOString(),
              },
            });
          }
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          this.updateConnection('disconnected');
          // Supply default active engineering presence
          if (this.handlers.onPresenceSync) {
            this.handlers.onPresenceSync(this.getDefaultPresence());
          }
        }
      });
    } catch {
      this.updateConnection('disconnected');
      if (this.handlers.onPresenceSync) {
        this.handlers.onPresenceSync(this.getDefaultPresence());
      }
    }

    return () => this.unsubscribe();
  }

  public broadcastTaskMove(task: TaskItem, newStatus: TaskStatus) {
    const updated = { ...task, status: newStatus };
    if (this.channel) {
      this.channel.send({
        type: 'broadcast',
        event: 'kanban_event',
        payload: {
          type: 'TASK_MOVED',
          data: updated,
        },
      });
    }
  }

  public broadcastTaskUpdate(task: TaskItem) {
    if (this.channel) {
      this.channel.send({
        type: 'broadcast',
        event: 'kanban_event',
        payload: {
          type: 'TASK_UPDATED',
          data: task,
        },
      });
    }
  }

  public unsubscribe() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    if (this.channel) {
      supabase.removeChannel(this.channel);
      this.channel = null;
    }
    this.updateConnection('disconnected');
  }

  private updateConnection(state: ConnectionState) {
    this.connectionState = state;
    if (this.handlers.onConnectionChange) {
      this.handlers.onConnectionChange(state);
    }
  }

  private getDefaultPresence(): PresenceUser[] {
    return [
      {
        userId: 'usr-1',
        name: 'Alex Rivera',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
        role: 'Staff AI Engineer',
        status: 'online',
        lastSeen: 'Active now',
      },
      {
        userId: 'usr-2',
        name: 'Elena Rostova',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100',
        role: 'Principal Architect',
        status: 'online',
        lastSeen: 'Active now',
      },
      {
        userId: 'usr-3',
        name: 'Marcus Chen',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
        role: 'QA Lead',
        status: 'busy',
        lastSeen: 'In Sprint Review',
      },
      {
        userId: 'usr-4',
        name: 'Sarah Jenkins',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
        role: 'Technical Program Manager',
        status: 'online',
        lastSeen: 'Active now',
      },
    ];
  }
}

