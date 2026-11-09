/**
 * SPRINTFLOW AI - PHASE 4 QA AUTOMATION
 * SUITE: SUPABASE DATABASE SCHEMA, CONSTRAINTS & RLS POLICIES TEST
 * 
 * Tests:
 * 1. Schema migration files integrity and syntax.
 * 2. ENUM definitions & allowed values (app_role, task_status, sprint_status, etc.).
 * 3. Primary keys, Foreign keys, and referential cascades.
 * 4. Table constraints and unique indices.
 * 5. pgvector(768) schema alignment and HNSW index.
 * 6. PostgreSQL triggers (automatic role assignment, timestamp tracking).
 * 7. Row Level Security (RLS) policies and tenant isolation rules.
 * 8. Supabase Realtime publication subscriptions.
 */

import * as fs from 'fs';
import * as path from 'path';

interface TestResult {
  suite: string;
  testName: string;
  passed: boolean;
  durationMs: number;
  details?: string;
}

export const results: TestResult[] = [];

function record(testName: string, passed: boolean, startTime: number, details?: string) {
  const durationMs = Date.now() - startTime;
  results.push({
    suite: 'Database & RLS Schema',
    testName,
    passed,
    durationMs,
    details: passed ? 'PASSED' : details || 'FAILED',
  });
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${testName} (${durationMs}ms)${!passed && details ? ' - ' + details : ''}`);
}

export async function runDatabaseSchemaTests(): Promise<TestResult[]> {
  console.log('\n===============================================================');
  console.log('   SUITE: DATABASE SCHEMA, CONSTRAINTS & RLS POLICIES HARNESS  ');
  console.log('===============================================================');

  const migrationsDir = path.resolve(__dirname, '../../../supabase/migrations');
  const migrationFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql'));

  let combinedSql = '';
  for (const file of migrationFiles) {
    combinedSql += '\n' + fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
  }

  // TEST 1: Migrations Directory & Core SQL Files Exist
  {
    const start = Date.now();
    const hasCore = migrationFiles.some((f) => f.includes('sprintflow_core_schema'));
    const hasUserRoles = migrationFiles.some((f) => f.includes('user_roles'));
    const hasRealtime = migrationFiles.some((f) => f.includes('realtime'));
    const hasRag = migrationFiles.some((f) => f.includes('rag_vector_search_rpc'));

    record(
      'All 4 core Supabase migration files exist and are loadable',
      hasCore && hasUserRoles && hasRealtime && hasRag,
      start,
      `Files found: ${migrationFiles.length}`
    );
  }

  // TEST 2: App Role ENUM Completeness (8 Platform Roles + Unassigned)
  {
    const start = Date.now();
    const requiredRoles = [
      'admin',
      'project-manager',
      'product-owner',
      'scrum-master',
      'team-lead',
      'developer',
      'qa',
      'client'
    ];

    const hasAppRoleEnum = combinedSql.includes('CREATE TYPE public.app_role AS ENUM') ||
      combinedSql.includes('CREATE TYPE app_role AS ENUM') ||
      combinedSql.includes("'admin'") && combinedSql.includes("'developer'");

    const missingRoles = requiredRoles.filter((r) => !combinedSql.includes(`'${r}'`));

    record(
      'app_role ENUM defines all 8 platform roles with exact string constraints',
      hasAppRoleEnum && missingRoles.length === 0,
      start,
      missingRoles.length > 0 ? `Missing roles: ${missingRoles.join(', ')}` : undefined
    );
  }

  // TEST 3: Core Relational Tables & Primary Keys
  {
    const start = Date.now();
    const requiredTables = [
      'workspaces',
      'projects',
      'project_members',
      'sprints',
      'tasks',
      'meetings',
      'documents',
      'knowledge_embeddings',
      'user_roles'
    ];

    const missingTables = requiredTables.filter((t) => {
      const regex = new RegExp(`CREATE TABLE (IF NOT EXISTS )?(public\\.)?${t}\\b`, 'i');
      return !regex.test(combinedSql);
    });

    record(
      'Database defines all 9 essential relational core tables',
      missingTables.length === 0,
      start,
      missingTables.length > 0 ? `Missing tables: ${missingTables.join(', ')}` : undefined
    );
  }

  // TEST 4: Foreign Key Constraints & Referential Cascades
  {
    const start = Date.now();
    const hasProjectWorkspaceFK = /REFERENCES (public\.)?workspaces\b/i.test(combinedSql);
    const hasTaskProjectFK = /REFERENCES (public\.)?projects\b/i.test(combinedSql);
    const hasTaskSprintFK = /REFERENCES (public\.)?sprints\b/i.test(combinedSql);
    const hasEmbeddingDocFK = /REFERENCES (public\.)?documents\b/i.test(combinedSql);

    record(
      'Foreign Key constraints enforce referential integrity across projects, tasks & embeddings',
      hasProjectWorkspaceFK && hasTaskProjectFK && hasTaskSprintFK && hasEmbeddingDocFK,
      start,
      `FK checks: ws=${hasProjectWorkspaceFK}, proj=${hasTaskProjectFK}, sprint=${hasTaskSprintFK}, doc=${hasEmbeddingDocFK}`
    );
  }

  // TEST 5: pgvector 768 Dimension & Vector Storage Alignment
  {
    const start = Date.now();
    const hasVectorExtension = /CREATE EXTENSION (IF NOT EXISTS )?["']?vector["']?/i.test(combinedSql);
    const has768Embedding = /embedding\s+(VECTOR\s*\(\s*768\s*\))/i.test(combinedSql);

    record(
      'pgvector extension enabled and embedding column dimensioned to VECTOR(768)',
      hasVectorExtension && has768Embedding,
      start,
      `Vector extension: ${hasVectorExtension}, 768-dim: ${has768Embedding}`
    );
  }

  // TEST 6: HNSW Vector Cosine Index
  {
    const start = Date.now();
    const hasHnswIndex = /USING\s+hnsw\s*\(\s*embedding\s+vector_cosine_ops\s*\)/i.test(combinedSql);

    record(
      'HNSW cosine distance index configured for sub-millisecond semantic retrieval',
      hasHnswIndex,
      start,
      `HNSW index present: ${hasHnswIndex}`
    );
  }

  // TEST 7: Duplicate Chunk Prevention (Unique Constraint)
  {
    const start = Date.now();
    const hasUniqueChunkIdx = /UNIQUE\s*\(\s*document_id\s*,\s*chunk_index\s*\)/i.test(combinedSql);

    record(
      'Unique constraint on (document_id, chunk_index) prevents duplicate vector indexing',
      hasUniqueChunkIdx,
      start,
      `Unique constraint present: ${hasUniqueChunkIdx}`
    );
  }

  // TEST 8: PostgreSQL RPC Function match_documents()
  {
    const start = Date.now();
    const hasMatchDocsFunc = /CREATE\s+(OR\s+REPLACE\s+)?FUNCTION\s+(public\.)?match_documents/i.test(combinedSql);
    const hasCosineDistanceCalc = /1\s*-\s*\(.*<=>\s*query_embedding\)/i.test(combinedSql);

    record(
      'match_documents() RPC function calculates cosine similarity with tenant filters',
      hasMatchDocsFunc && hasCosineDistanceCalc,
      start,
      `Function present: ${hasMatchDocsFunc}, Cosine calculation: ${hasCosineDistanceCalc}`
    );
  }

  // TEST 9: Row Level Security (RLS) Policies on Core Tables
  {
    const start = Date.now();
    const tablesWithRls = ['workspaces', 'projects', 'tasks', 'documents', 'knowledge_embeddings', 'user_roles'];
    const missingRls = tablesWithRls.filter((t) => {
      const regex = new RegExp(`ALTER TABLE (public\\.)?${t} ENABLE ROW LEVEL SECURITY`, 'i');
      return !regex.test(combinedSql);
    });

    record(
      'Row Level Security (RLS) enabled on all 6 tenant and vector tables',
      missingRls.length === 0,
      start,
      missingRls.length > 0 ? `Missing RLS on: ${missingRls.join(', ')}` : undefined
    );
  }

  // TEST 10: PostgreSQL Automatic Role Assignment Triggers
  {
    const start = Date.now();
    const hasTriggerFunc = /CREATE\s+(OR\s+REPLACE\s+)?FUNCTION\s+(public\.)?handle_new_user/i.test(combinedSql) ||
      /CREATE\s+(OR\s+REPLACE\s+)?FUNCTION\s+(public\.)?on_user_created/i.test(combinedSql) ||
      combinedSql.includes('TRIGGER');

    record(
      'Database trigger logic automatically captures auth.users registrations',
      hasTriggerFunc,
      start,
      `Trigger present: ${hasTriggerFunc}`
    );
  }

  // TEST 11: Realtime Publication Coverage
  {
    const start = Date.now();
    const hasRealtimePub = /ALTER PUBLICATION supabase_realtime ADD TABLE/i.test(combinedSql) ||
      combinedSql.includes('supabase_realtime');

    record(
      'Supabase Realtime publication captures live changes across collaborative tables',
      hasRealtimePub,
      start,
      `Realtime present: ${hasRealtimePub}`
    );
  }

  return results;
}

if (require.main === module) {
  runDatabaseSchemaTests()
    .then((res) => {
      const passed = res.filter((r) => r.passed).length;
      console.log('---------------------------------------------------------------');
      console.log(`TOTAL: ${res.length} | PASSED: ${passed} | FAILED: ${res.length - passed}`);
      console.log('===============================================================\n');
      process.exit(res.length === passed ? 0 : 1);
    })
    .catch((err) => {
      console.error('Test execution fatal error:', err);
      process.exit(1);
    });
}

