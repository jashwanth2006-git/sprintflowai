import { Router } from 'express';
import { getRisks, mitigateRisk, triggerRiskAssessment } from '../controllers/riskController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getRisks);
router.patch('/:id/mitigate', requireRole(['admin', 'project-manager', 'team-lead']), mitigateRisk);
router.post('/assess', requireRole(['admin', 'project-manager', 'team-lead']), triggerRiskAssessment);

export default router;

