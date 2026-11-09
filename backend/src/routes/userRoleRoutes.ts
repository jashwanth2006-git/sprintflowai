import { Router } from 'express';
import { userRoleController } from '../controllers/userRoleController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

// Endpoint for current user to query their own role status
router.get('/my-role', userRoleController.getMyRole);

// Administrative & Project Management Endpoints: Require Admin or Project Manager role
router.get('/', authenticate, requireRole(['admin', 'project-manager']), userRoleController.getAllUserRoles);
router.post('/assign', authenticate, requireRole(['admin', 'project-manager']), userRoleController.assignRole);

export default router;
