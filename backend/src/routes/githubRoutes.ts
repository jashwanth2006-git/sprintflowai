import { Router } from 'express';
import { 
  connectGithub, 
  handleCallback, 
  getIntegrationStatus, 
  disconnectGithub, 
  getRepositories, 
  importRepository, 
  removeRepository, 
  getCommits, 
  getPullRequests, 
  getPullRequestById, 
  generateAiPrReview, 
  handleWebhook 
} from '../controllers/githubController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

// Public / Signature-verified Webhook endpoint
router.post('/webhooks', handleWebhook);

// Authenticated Endpoints
router.use(authenticate);

// OAuth & Integration Lifecycle
router.get('/connect', connectGithub);
router.get('/callback', handleCallback);
router.get('/status', getIntegrationStatus);
router.post('/disconnect', disconnectGithub);

// Repositories
router.get('/repositories', getRepositories);
router.post('/repositories', importRepository);
router.delete('/repositories/:id', removeRepository);

// Commits & PRs
router.get('/commits', getCommits);
router.get('/pull-requests', getPullRequests);
router.get('/pull-requests/:id', getPullRequestById);
router.post('/pull-requests/:id/ai-review', generateAiPrReview);

export default router;

