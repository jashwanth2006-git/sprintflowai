import { Router } from 'express';
import { 
  getDocuments, 
  getDocumentById, 
  createDocument, 
  deleteDocument, 
  indexDocument,
  searchKnowledge, 
  chatWithKnowledge, 
  getCollections, 
  createCollection,
  getConversations,
  getConversationMessages,
  submitFeedback,
  getKnowledgeAnalytics
} from '../controllers/knowledgeController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Analytics
router.get('/analytics', getKnowledgeAnalytics);

// Documents CRUD & Vector Indexing
router.get('/documents', getDocuments);
router.post('/documents', createDocument);
router.get('/documents/:id', getDocumentById);
router.delete('/documents/:id', deleteDocument);
router.post('/documents/:id/index', indexDocument);

// Vector Search & Conversational RAG
router.post('/search', searchKnowledge);
router.post('/chat', chatWithKnowledge);

// Collections
router.get('/collections', getCollections);
router.post('/collections', createCollection);

// Conversations & Feedback
router.get('/conversations', getConversations);
router.get('/conversations/:id/messages', getConversationMessages);
router.post('/feedback', submitFeedback);

export default router;

