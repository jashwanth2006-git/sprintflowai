import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import {
  getUserStories,
  getUserStoryById,
  createUserStory,
  updateUserStory,
} from '../controllers/userStoryController';

const router = Router();

router.get('/', authenticate, getUserStories);
router.get('/:id', authenticate, getUserStoryById);
router.post('/', authenticate, createUserStory);
router.patch('/:id', authenticate, updateUserStory);

export default router;
