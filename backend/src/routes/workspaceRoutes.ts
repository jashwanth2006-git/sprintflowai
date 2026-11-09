import { Router } from 'express';
import {
  getWorkspaces,
  getWorkspaceById,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  getWorkspaceMembers,
  addWorkspaceMember,
  updateWorkspaceMember,
  removeWorkspaceMember,
  getWorkspaceActivities,
} from '../controllers/workspaceController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);

// Workspaces
router.get('/', getWorkspaces);
router.post('/', requireRole(['admin', 'project-manager']), createWorkspace);
router.get('/:id', getWorkspaceById);
router.put('/:id', requireRole(['admin', 'project-manager']), updateWorkspace);
router.delete('/:id', requireRole(['admin']), deleteWorkspace);

// Workspace Members
router.get('/:id/members', getWorkspaceMembers);
router.post('/:id/members', requireRole(['admin', 'project-manager']), addWorkspaceMember);
router.put('/:id/members/:memberId', requireRole(['admin', 'project-manager']), updateWorkspaceMember);
router.delete('/:id/members/:memberId', requireRole(['admin', 'project-manager']), removeWorkspaceMember);

// Activity Log
router.get('/:id/activities', getWorkspaceActivities);

export default router;

