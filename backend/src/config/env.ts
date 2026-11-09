import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  supabaseUrl: process.env.SUPABASE_URL || 'https://jrdwyezdihqmaatlwlzl.supabase.co',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpyZHd5ZXpkaWhxbWFhdGx3bHpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTk2MDgsImV4cCI6MjEwMDI5NTYwOH0.7Bs37bCBg7jISSv40WZbbBwLFfBBStiq-ePadyKes3E',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  aiEngineUrl: process.env.AI_ENGINE_URL || 'http://localhost:8000',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '180', 10),
};

/**
 * Validates that required environment variables and connections are properly configured.
 */
export function validateEnv(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];

  if (!config.supabaseUrl) {
    missing.push('SUPABASE_URL');
  }

  if (!config.supabaseAnonKey && !config.supabaseServiceRoleKey) {
    missing.push('SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY');
  }

  if (missing.length > 0) {
    console.error(`❌ [Config Error]: Missing required environment variables: ${missing.join(', ')}`);
  } else {
    console.log(`🔐 [Config]: Supabase environment successfully synchronized to ${config.supabaseUrl}`);
  }

  return { valid: missing.length === 0, missing };
}
