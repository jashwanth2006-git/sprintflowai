import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jrdwyezdihqmaatlwlzl.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpyZHd5ZXpkaWhxbWFhdGx3bHpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTk2MDgsImV4cCI6MjEwMDI5NTYwOH0.7Bs37bCBg7jISSv40WZbbBwLFfBBStiq-ePadyKes3E';

declare global {
  // eslint-disable-next-line no-var
  var __sprintflowSupabaseClient: SupabaseClient | undefined;
}

/**
 * Global Singleton to prevent "Multiple GoTrueClient instances detected" in Next.js Turbopack / Fast Refresh
 */
export const supabase: SupabaseClient = (() => {
  if (typeof window !== 'undefined') {
    if (!window.__sprintflowSupabaseClient) {
      window.__sprintflowSupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
    }
    return window.__sprintflowSupabaseClient;
  }

  if (!globalThis.__sprintflowSupabaseClient) {
    globalThis.__sprintflowSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return globalThis.__sprintflowSupabaseClient;
})();

/**
 * Creates an isolated, unpersisted Supabase client specifically for admin account creation
 * without overriding or interfering with the currently logged-in administrator's session.
 */
export function createIsolatedAuthClient(): SupabaseClient {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Get current authenticated user session & role
 */
export async function getAuthenticatedUserRole() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  
  // Try reading role from user_metadata or default to 'developer'
  const role = user.user_metadata?.role || 'developer';
  return role;
}
