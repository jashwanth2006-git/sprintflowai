import { Router } from 'express';
import { 
  getMonitoringOverview, 
  getAgentConfigurations, 
  getExecutionsFeed, 
  getExecutionById, 
  getWorkflows, 
  getMetrics, 
  getErrorAlerts, 
  retryExecution, 
  updateAgentConfig 
} from '../controllers/aiMonitoringController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);
router.use(requireRole(['admin']));

// Executive KPI & Overview
router.get('/overview', getMonitoringOverview);

// Individual Agent Monitoring & Configurations
router.get('/agents', getAgentConfigurations);
router.patch('/agents/:id/config', updateAgentConfig);

// Real-Time Executions Feed & Audit Trail
router.get('/executions', getExecutionsFeed);
router.get('/executions/:id', getExecutionById);
router.post('/executions/:id/retry', retryExecution);

// Workflows & Metrics
router.get('/workflows', getWorkflows);
router.get('/metrics', getMetrics);
router.get('/errors', getErrorAlerts);

export default router;

