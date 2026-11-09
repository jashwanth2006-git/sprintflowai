import { Router } from 'express';
import {
  getTeam,
  inviteMember,
  updateMember,
  removeMember,
} from '../controllers/teamController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getTeam);
router.post('/invite', requireRole(['admin', 'project-manager', 'team-lead']), inviteMember);
router.put('/:id', requireRole(['admin', 'project-manager', 'team-lead']), updateMember);
router.delete('/:id', requireRole(['admin', 'project-manager']), removeMember);

export default router;

