import { Router } from 'express';
import { 
  getExecutiveAnalytics, 
  getProjectAnalytics, 
  getSprintAnalytics, 
  getTeamAnalytics, 
  getProductivityAnalytics, 
  getRiskAnalytics, 
  generateReport, 
  getReports, 
  getReportById,
  getScheduledReports,
  createScheduledReport
} from '../controllers/analyticsController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Core Analytics
router.get('/', getExecutiveAnalytics);
router.get('/executive', getExecutiveAnalytics);
router.get('/projects', getProjectAnalytics);
router.get('/sprints', getSprintAnalytics);
router.get('/team', getTeamAnalytics);
router.get('/productivity', getProductivityAnalytics);
router.get('/risks', getRiskAnalytics);

// Report Generation & History
router.post('/reports/generate', generateReport);
router.get('/reports', getReports);
router.get('/reports/:id', getReportById);

// Scheduled Reports
router.get('/scheduled', getScheduledReports);
router.post('/scheduled', createScheduledReport);

export default router;
