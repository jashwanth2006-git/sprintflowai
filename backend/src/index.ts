import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config, validateEnv } from './config/env';
import apiRoutes from './routes/api';
import { rateLimiter } from './middleware/rateLimiter';
import { requestLogger } from './middleware/logger';

// Validate environment integrity on startup
validateEnv();

const app: Express = express();
const PORT = config.port;

// Security & Parsing Middlewares
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Dynamic CORS configuration allowing localhost and production domains
const allowedOrigins = [
  config.clientUrl,
  'http://localhost:3000',
  'https://sprintflow.ai',
  'https://sprintflow-ai.vercel.app',
  'https://www.sprintflowai.site',
  'https://sprintflowai.site',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.railway.app') ||
        origin.endsWith('.sprintflowai.site') ||
        origin === 'https://sprintflowai.site' ||
        origin === 'https://www.sprintflowai.site'
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy does not allow access from ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-user-role', 'x-user-email', 'x-workspace-id'],
  })
);
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(requestLogger);
app.use(rateLimiter);

// Root & Health Checks for Cloud Deployment (Railway)
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    service: 'sprintflow-backend',
    version: '1.0.0',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    supabaseConnected: Boolean(config.supabaseUrl && config.supabaseAnonKey),
  });
});

app.get('/ready', (req: Request, res: Response) => {
  const isReady = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  if (isReady) {
    res.status(200).json({
      status: 'ready',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      status: 'not_ready',
      database: 'disconnected',
      error: 'Required environment credentials are missing',
    });
  }
});

app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'SprintFlow AI Backend Service',
    description: 'Enterprise REST APIs for Agentic Agile Project Management',
    status: 'online',
    version: '1.0.0',
    documentation: '/api/docs',
    healthCheck: '/health',
  });
});

// Mount Central API Router
app.use('/api', apiRoutes);

// Centralized 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('[GlobalErrorHandler]', err.stack || err.message);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: config.nodeEnv === 'development' ? err.message : 'An unexpected error occurred',
  });
});

// Start Server - Explicitly bind to 0.0.0.0 for containerized cloud deployment (Railway)
const server = app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`⚡️[SprintFlow API]: Production server listening on http://0.0.0.0:${PORT}`);
  console.log(`📡[Docs]: Endpoint documentation available at http://0.0.0.0:${PORT}/api/docs`);
});

// Handle graceful termination for Railway container lifecycle
const handleGracefulShutdown = (signal: string) => {
  console.log(`[Lifecycle]: ${signal} signal received: closing HTTP server gracefully`);
  server.close(() => {
    console.log('[Lifecycle]: HTTP server closed successfully');
    process.exit(0);
  });

  // Force shutdown after 10s if connections refuse to terminate
  setTimeout(() => {
    console.error('[Lifecycle]: Forced shutdown due to open connections timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

export default app;
