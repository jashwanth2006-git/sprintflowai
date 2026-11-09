import { Router } from 'express';
import { 
  getClientDashboardData,
  getClientProjects, 
  getClientProjectById, 
  getDeliverables, 
  approveDeliverable, 
  rejectDeliverable, 
  getFeedback, 
  submitFeedback, 
  getChangeRequests, 
  submitChangeRequest, 
  getDiscussions, 
  postDiscussion 
} from '../controllers/clientController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Client Dashboard Overview
router.get('/dashboard', getClientDashboardData);

// Projects (Client-Safe View)
router.get('/projects', getClientProjects);
router.get('/projects/:id', getClientProjectById);

// Deliverables & Client Approvals
router.get('/deliverables', getDeliverables);
router.post('/deliverables/:id/approve', approveDeliverable);
router.post('/deliverables/:id/reject', rejectDeliverable);

// Feedback & Change Requests
router.get('/feedback', getFeedback);
router.post('/feedback', submitFeedback);
router.get('/change-requests', getChangeRequests);
router.post('/change-requests', submitChangeRequest);

// Stakeholder Discussions
router.get('/discussions', getDiscussions);
router.post('/discussions', postDiscussion);

export default router;

