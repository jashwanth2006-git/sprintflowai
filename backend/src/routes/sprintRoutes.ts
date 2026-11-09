import { Router } from 'express';
import {
  getSprints,
  getSprintById,
  createSprint,
  updateSprint,
  startSprint,
  completeSprint,
  planSprint,
  commitSprintPlan,
  getSprintAnalytics,
  submitStandup,
  getSprintStandups,
  getSprintRetrospective,
  createOrUpdateRetrospective,
  approveRetrospective,
} from '../controllers/sprintController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);

// Sprint CRUD & Lifecycle
router.get('/', getSprints);
router.get('/:id', getSprintById);
router.post('/', requireRole(['admin', 'project-manager', 'scrum-master']), createSprint);
router.put('/:id', requireRole(['admin', 'project-manager', 'scrum-master']), updateSprint);
router.post('/:id/start', requireRole(['admin', 'project-manager', 'scrum-master']), startSprint);
router.post('/:id/complete', requireRole(['admin', 'project-manager', 'scrum-master']), completeSprint);

// Module 2: AI Sprint Planning & Commit Guard
router.post('/:id/plan', planSprint);
router.post('/:id/plan/commit', requireRole(['admin', 'project-manager', 'scrum-master']), commitSprintPlan);

// Module 5: Sprint Analytics
router.get('/:id/analytics', getSprintAnalytics);

// Module 3: Daily Standup
router.post('/:id/standups', submitStandup);
router.get('/:id/standups', getSprintStandups);

// Module 4: Sprint Retrospective & Approval
router.get('/:id/retrospective', getSprintRetrospective);
router.post('/:id/retrospective', requireRole(['admin', 'project-manager', 'scrum-master']), createOrUpdateRetrospective);
router.patch('/:id/retrospective/approve', requireRole(['admin', 'project-manager', 'scrum-master']), approveRetrospective);

export default router;
