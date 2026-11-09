import { Router } from 'express';
import { getMe, verifySession } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.get('/me', authenticate, getMe);
router.post('/verify', verifySession);

export default router;

