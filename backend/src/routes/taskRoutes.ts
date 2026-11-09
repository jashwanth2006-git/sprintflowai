import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskComments,
  addComment,
} from '../controllers/taskController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', requireRole(['admin', 'project-manager', 'team-lead']), deleteTask);

// Comments Sub-resources
router.get('/:id/comments', getTaskComments);
router.post('/:id/comments', addComment);

export default router;
