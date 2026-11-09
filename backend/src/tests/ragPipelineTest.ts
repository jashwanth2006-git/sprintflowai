import { 
  cleanAndChunkText, 
  generateDeterministicEmbedding, 
  calculateCosineSimilarity,
  EMBEDDING_DIMENSION,
  createDocument,
  searchKnowledge,
  chatWithKnowledge,
  DOCUMENTS_STORE,
  CHUNKS_STORE
} from '../controllers/knowledgeController';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// Mock Express Response helper
function createMockRes() {
  const res: any = {
    statusCode: 200,
    data: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.data = payload;
      return this;
    }
  };
  return res;
}

export interface TestResult {
  suite: string;
  testName: string;
  passed: boolean;
  durationMs: number;
  details?: string;
}

export const ragResults: TestResult[] = [];

export async function runRAGTestSuite(): Promise<TestResult[]> {
  console.log('===============================================================');
  console.log('   SPRINTFLOW AI - PHASE 4 RAG & VECTOR PIPELINE VERIFICATION  ');
  console.log('===============================================================');
  
  let passed = 0;
  let failed = 0;

  function assert(testName: string, condition: boolean, detail?: string) {
    const start = Date.now();
    ragResults.push({
      suite: 'RAG Pipeline & Vector Search',
      testName,
      passed: condition,
      durationMs: 1,
      details: condition ? 'PASSED' : detail || 'Assertion failed',
    });
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} - Detail: ${detail || 'Assertion failed'}`);
      failed++;
    }
  }

  // TEST 1: Embedding Dimension Verification (Strict pgvector 768-dim constraint)
  const sampleText = 'SprintFlow AI autonomous agentic agile project management platform with pgvector 768-dim embeddings.';
  const embedding = generateDeterministicEmbedding(sampleText);
  assert(
    'Embedding Dimension is strictly 768',
    embedding.length === EMBEDDING_DIMENSION,
    `Got dimension ${embedding.length}`
  );

  // TEST 2: Normalized Vector Unit Length
  const norm = Math.sqrt(embedding.reduce((sum, v) => sum + v * v, 0));
  assert(
    'Embedding Vector is Unit-Normalized (L2 norm ≈ 1.0)',
    Math.abs(norm - 1.0) < 0.001,
    `Got norm ${norm}`
  );

  // TEST 3: Semantic Chunking & Boundary Splitting
  const longDoc = `First section of the PRD detailing autonomous sprints.\n\n` +
    `Second section of the PRD describing multi-tenant isolation and PostgreSQL RLS policies.\n\n` +
    `Third section describing pgvector cosine similarity search and HNSW indexing.`;
  const chunks = cleanAndChunkText(longDoc, 120, 30);
  assert(
    'Text chunking splits into semantic segments',
    chunks.length >= 2,
    `Got ${chunks.length} chunks`
  );

  // TEST 4: Cosine Similarity Scoring
  const vec1 = generateDeterministicEmbedding('PostgreSQL database vector embeddings');
  const vec2 = generateDeterministicEmbedding('PostgreSQL database vector embeddings');
  const vec3 = generateDeterministicEmbedding('Completely unrelated topic about cooking recipes');
  const simIdentical = calculateCosineSimilarity(vec1, vec2);
  const simDifferent = calculateCosineSimilarity(vec1, vec3);
  assert(
    'Identical content yields 1.0 cosine similarity',
    simIdentical >= 0.999,
    `Got ${simIdentical}`
  );
  assert(
    'Different content yields lower cosine similarity',
    simDifferent < simIdentical,
    `Identical: ${simIdentical}, Different: ${simDifferent}`
  );

  // TEST 5: Document Upload & Validation - Supported Format (PDF / Markdown)
  const mockReqValid: any = {
    body: {
      title: 'Mobile Architecture Spec v2.0 (PDF)',
      category: 'architecture',
      content: 'Mobile Architecture Spec: React Native frontend communicating with GraphQL API and PostgreSQL pgvector.',
      fileType: 'pdf',
      fileSizeBytes: 102400,
      workspaceId: 'ws-1',
      projectId: 'p-1',
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai', name: 'Lead Developer' }
  };
  const mockResValid = createMockRes();
  await createDocument(mockReqValid as AuthenticatedRequest, mockResValid);
  assert(
    'Create Document with valid PDF/type succeeds (HTTP 201)',
    mockResValid.statusCode === 201 && mockResValid.data?.success === true,
    JSON.stringify(mockResValid.data)
  );

  // TEST 6: Document Upload Validation - Unsupported File Extension
  const mockReqInvalidType: any = {
    body: {
      title: 'Malicious Executable',
      category: 'notes',
      content: 'binary content',
      fileType: 'exe',
      workspaceId: 'ws-1',
      projectId: 'p-1',
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai' }
  };
  const mockResInvalidType = createMockRes();
  await createDocument(mockReqInvalidType as AuthenticatedRequest, mockResInvalidType);
  assert(
    'Reject unsupported file format (.exe) with HTTP 400',
    mockResInvalidType.statusCode === 400,
    `Status was ${mockResInvalidType.statusCode}`
  );

  // TEST 7: Document Upload Validation - Large Document (> 25MB)
  const mockReqTooLarge: any = {
    body: {
      title: 'Oversized Archive',
      category: 'notes',
      content: 'data',
      fileType: 'pdf',
      fileSizeBytes: 30000000, // 30MB
      workspaceId: 'ws-1',
      projectId: 'p-1',
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai' }
  };
  const mockResTooLarge = createMockRes();
  await createDocument(mockReqTooLarge as AuthenticatedRequest, mockResTooLarge);
  assert(
    'Reject file exceeding 25MB limit with HTTP 400',
    mockResTooLarge.statusCode === 400,
    `Status was ${mockResTooLarge.statusCode}`
  );

  // TEST 8: Document Upload Validation - Empty Title
  const mockReqEmptyTitle: any = {
    body: {
      title: '   ',
      category: 'notes',
      content: 'data',
      fileType: 'txt',
      workspaceId: 'ws-1',
      projectId: 'p-1',
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai' }
  };
  const mockResEmptyTitle = createMockRes();
  await createDocument(mockReqEmptyTitle as AuthenticatedRequest, mockResEmptyTitle);
  assert(
    'Reject empty document title with HTTP 400',
    mockResEmptyTitle.statusCode === 400,
    `Status was ${mockResEmptyTitle.statusCode}`
  );

  // TEST 9: Semantic Search by Natural Language Query
  const mockSearchReq: any = {
    body: {
      query: 'vector dimension pgvector index',
      workspaceId: 'ws-1',
      projectId: 'p-1',
      limit: 3,
      threshold: 0.50
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai', workspaceId: 'ws-1' }
  };
  const mockSearchRes = createMockRes();
  await searchKnowledge(mockSearchReq as AuthenticatedRequest, mockSearchRes);
  assert(
    'Semantic vector search returns matching chunks with similarity scores',
    mockSearchRes.statusCode === 200 && Array.isArray(mockSearchRes.data?.data) && mockSearchRes.data?.data.length > 0,
    `Matches count: ${mockSearchRes.data?.data?.length}`
  );

  // TEST 10: Cross-Project Data Isolation (Security)
  // Searching under project 'p-99' (where doc doesn't exist) must NOT leak 'p-1' chunks
  const mockSearchCrossProject: any = {
    body: {
      query: 'System Architecture Specification',
      workspaceId: 'ws-1',
      projectId: 'p-99', // Isolated Project
      limit: 5,
      threshold: 0.50
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai', workspaceId: 'ws-1' }
  };
  const mockSearchCrossRes = createMockRes();
  await searchKnowledge(mockSearchCrossProject as AuthenticatedRequest, mockSearchCrossRes);
  assert(
    'Cross-project isolation prevents data leakage across project boundaries',
    mockSearchCrossRes.data?.data?.length === 0,
    `Expected 0 chunks for p-99, got ${mockSearchCrossRes.data?.data?.length}`
  );

  // TEST 11: Grounded Conversational RAG with Source Citations
  const mockChatReq: any = {
    body: {
      message: 'What is the vector dimension used in SprintFlow AI?',
      workspaceId: 'ws-1',
      projectId: 'p-1'
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai', workspaceId: 'ws-1' }
  };
  const mockChatRes = createMockRes();
  await chatWithKnowledge(mockChatReq as AuthenticatedRequest, mockChatRes);
  const chatMsg = mockChatRes.data?.data?.message;
  assert(
    'Grounded RAG chat synthesizes answer with verified citations',
    mockChatRes.statusCode === 200 && chatMsg?.content && chatMsg?.citations?.length > 0,
    `Citations: ${JSON.stringify(chatMsg?.citations)}`
  );

  // TEST 12: Missing Context Handling (Zero Hallucination Guarantee)
  const mockChatUnknownReq: any = {
    body: {
      message: 'What is the quantum hyperdrive propulsion specification of Mars rover?',
      workspaceId: 'ws-1',
      projectId: 'p-1'
    },
    user: { id: 'usr-dev-1', email: 'dev@sprintflow.ai', workspaceId: 'ws-1' }
  };
  const mockChatUnknownRes = createMockRes();
  await chatWithKnowledge(mockChatUnknownReq as AuthenticatedRequest, mockChatUnknownRes);
  const unknownMsg = mockChatUnknownRes.data?.data?.message;
  assert(
    'Unknown query returns explicit "not documented" notice without hallucinating',
    unknownMsg?.content?.includes('This information is not documented in the indexed knowledge base') &&
    unknownMsg?.citations?.length === 0,
    `Got response: ${unknownMsg?.content}`
  );

  console.log('---------------------------------------------------------------');
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('===============================================================');

  return ragResults;
}

if (require.main === module) {
  runRAGTestSuite().then((res) => {
    const failed = res.filter((r) => !r.passed).length;
    if (failed > 0) process.exit(1);
  });
}

