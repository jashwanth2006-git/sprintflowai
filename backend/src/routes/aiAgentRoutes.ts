import { Router } from 'express';
import { getAgentCatalog, getAgentExecutions, executeAgent } from '../controllers/aiAgentController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/catalog', getAgentCatalog);
router.get('/executions', getAgentExecutions);
router.post('/execute', executeAgent);

export default router;

