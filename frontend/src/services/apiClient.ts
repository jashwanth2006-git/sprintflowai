import { supabase } from '@/lib/supabase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://sprint-flow-ai-production.up.railway.app/api';

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string; error?: any }> {
  try {
    const savedUser = typeof window !== 'undefined' ? localStorage.getItem('sprintflow_user') : null;
    const activeWsId = typeof window !== 'undefined' ? localStorage.getItem('sprintflow_active_workspace') : null;

    let userRole = 'admin';
    let userEmail = 'admin@gmail.com';
    let userToken = '';

    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.role) userRole = parsed.role;
        if (parsed.email) userEmail = parsed.email;
        if (parsed.token) userToken = parsed.token;
      } catch {
        // ignore
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-user-role': userRole,
      'x-user-email': userEmail,
      'x-workspace-id': activeWsId || '11111111-1111-1111-1111-111111111111',
      ...(options.headers as Record<string, string>),
    };

    // Attach Supabase access token if session exists, else provide reliable role-based token
    try {
      const sessionResult = await supabase.auth.getSession();
      const sessionToken = sessionResult.data.session?.access_token;
      if (sessionToken) {
        headers['Authorization'] = `Bearer ${sessionToken}`;
      }
    } catch {
      // Offline fallback
    }

    if (!headers['Authorization']) {
      if (userToken) {
        headers['Authorization'] = `Bearer ${userToken}`;
      } else {
        headers['Authorization'] = `Bearer dev-${userRole}-token`;
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const json = await res.json();

    // If server reports account is blocked or revoked, terminate session immediately
    if (res.status === 403 && typeof window !== 'undefined') {
      const errStr = (json.error || json.message || '').toLowerCase();
      if (errStr.includes('block') || errStr.includes('suspend') || errStr.includes('revok')) {
        if (!window.location.pathname.startsWith('/login')) {
          localStorage.removeItem('sprintflow_user');
          supabase.auth.signOut().catch(() => {});
          window.location.href = '/login?blocked=true';
        }
      }
    }

    return json;
  } catch (err: any) {
    // Network or timeout error - client fallback
    return {
      success: false,
      error: err.message || 'API connection failed',
    };
  }
}


export const apiClient = {
  get: async <T>(endpoint: string) => {
    const res = await apiFetch<T>(endpoint, { method: 'GET' });
    return { data: res.data as T, success: res.success };
  },
  post: async <T>(endpoint: string, body?: any) => {
    const res = await apiFetch<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
    return { data: res.data as T, success: res.success };
  },
  put: async <T>(endpoint: string, body?: any) => {
    const res = await apiFetch<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
    return { data: res.data as T, success: res.success };
  },
  patch: async <T>(endpoint: string, body?: any) => {
    const res = await apiFetch<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
    return { data: res.data as T, success: res.success };
  },
  delete: async <T>(endpoint: string) => {
    const res = await apiFetch<T>(endpoint, { method: 'DELETE' });
    return { data: res.data as T, success: res.success };
  },
};
