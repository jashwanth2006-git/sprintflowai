import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import {
  getTestCases,
  getTestCaseById,
  createTestCase,
  updateTestCase,
  getQAMetrics,
} from '../controllers/qaController';

const router = Router();

router.get('/test-cases', authenticate, getTestCases);
router.get('/test-cases/:id', authenticate, getTestCaseById);
router.post('/test-cases', authenticate, createTestCase);
router.patch('/test-cases/:id', authenticate, updateTestCase);
router.get('/metrics', authenticate, getQAMetrics);

export default router;
