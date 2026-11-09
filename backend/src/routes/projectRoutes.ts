import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  archiveProject,
  deleteProject,
  getProjectDashboard,
  initializeProjectAi,
} from '../controllers/projectController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);

// Projects
router.get('/', getProjects);
router.post('/', requireRole(['admin', 'project-manager', 'product-owner']), createProject);
router.get('/:id', getProjectById);
router.put('/:id', requireRole(['admin', 'project-manager', 'product-owner', 'team-lead']), updateProject);
router.patch('/:id/archive', requireRole(['admin', 'project-manager']), archiveProject);
router.delete('/:id', requireRole(['admin', 'project-manager']), deleteProject);

// Interactive Project Dashboard Analytics
router.get('/:id/dashboard', getProjectDashboard);

// Autonomous LangGraph AI Project Initialization
router.post('/:id/initialize-ai', requireRole(['admin', 'project-manager']), initializeProjectAi);

export default router;

