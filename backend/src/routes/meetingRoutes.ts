import { Router } from 'express';
import { 
  getMeetings, 
  getMeetingById,
  createMeeting,
  updateMeeting,
  deleteMeeting,
  uploadMeetingArtifact,
  processMeetingWithAI,
  getMeetingSummary, 
  getMeetingActionItems,
  approveActionItem,
  getMeetingAnalytics
} from '../controllers/meetingController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Analytics Overview
router.get('/analytics/overview', getMeetingAnalytics);

// CRUD
router.get('/', getMeetings);
router.post('/', createMeeting);
router.get('/:id', getMeetingById);
router.put('/:id', updateMeeting);
router.delete('/:id', deleteMeeting);

// Artifact upload & AI Intelligence
router.post('/:id/upload', uploadMeetingArtifact);
router.post('/:id/process', processMeetingWithAI);
router.get('/:id/summary', getMeetingSummary);
router.get('/:id/action-items', getMeetingActionItems);

// Human-in-the-Loop Task Approval
router.post('/:id/action-items/:actionId/approve', approveActionItem);

export default router;
