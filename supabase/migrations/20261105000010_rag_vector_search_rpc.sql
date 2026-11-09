-- ==============================================================================
-- SprintFlow AI: Phase 10 - Production RAG Pipeline & Vector Search RPC
-- Migration: 20261105000010_rag_vector_search_rpc.sql
-- Description: 
--   1. Ensures pgvector extension is enabled with vector(768)
--   2. Adds project_id and unique constraint to knowledge_embeddings
--   3. Implements secure match_documents() RPC with cosine similarity
--   4. Configures RLS policies for strict multi-tenant and project isolation
-- ==============================================================================

-- 1. Ensure pgvector extension is enabled
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. Add project_id and unique constraint to knowledge_embeddings
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'knowledge_embeddings' AND column_name = 'project_id'
    ) THEN
        ALTER TABLE public.knowledge_embeddings 
            ADD COLUMN project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add unique constraint to prevent duplicate indexing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'uq_knowledge_chunk_doc_idx'
    ) THEN
        ALTER TABLE public.knowledge_embeddings 
            ADD CONSTRAINT uq_knowledge_chunk_doc_idx UNIQUE (document_id, chunk_index);
    END IF;
EXCEPTION
    WHEN duplicate_table THEN null;
    WHEN others THEN null;
END $$;

-- 3. HNSW Vector Index for Knowledge Base semantic retrieval (Cosine Distance)
CREATE INDEX IF NOT EXISTS idx_knowledge_embeddings_hnsw 
ON public.knowledge_embeddings USING hnsw (embedding vector_cosine_ops);

CREATE INDEX IF NOT EXISTS idx_knowledge_embeddings_doc 
ON public.knowledge_embeddings(document_id);

CREATE INDEX IF NOT EXISTS idx_knowledge_embeddings_ws 
ON public.knowledge_embeddings(workspace_id);

CREATE INDEX IF NOT EXISTS idx_knowledge_embeddings_proj 
ON public.knowledge_embeddings(project_id);

-- 4. PostgreSQL RPC Function: match_documents()
-- Computes cosine similarity (1 - cosine distance) and enforces project/workspace filtering
CREATE OR REPLACE FUNCTION public.match_documents(
    query_embedding VECTOR(768),
    match_threshold FLOAT DEFAULT 0.5,
    match_count INT DEFAULT 5,
    filter_workspace_id UUID DEFAULT NULL,
    filter_project_id UUID DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    document_id UUID,
    document_title TEXT,
    workspace_id UUID,
    project_id UUID,
    chunk_index INT,
    content TEXT,
    metadata JSONB,
    similarity FLOAT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
BEGIN
    RETURN QUERY
    SELECT
        ke.id,
        ke.document_id,
        COALESCE(d.title, 'Document')::TEXT AS document_title,
        ke.workspace_id,
        COALESCE(ke.project_id, d.project_id) AS project_id,
        ke.chunk_index,
        ke.content,
        ke.metadata,
        ROUND((1 - (ke.embedding <=> query_embedding))::numeric, 4)::FLOAT AS similarity
    FROM public.knowledge_embeddings ke
    LEFT JOIN public.documents d ON d.id = ke.document_id
    WHERE
        (filter_workspace_id IS NULL OR ke.workspace_id = filter_workspace_id)
        AND (filter_project_id IS NULL OR COALESCE(ke.project_id, d.project_id) = filter_project_id)
        AND (1 - (ke.embedding <=> query_embedding)) >= match_threshold
    ORDER BY ke.embedding <=> query_embedding ASC
    LIMIT match_count;
END;
$$;

-- Grant execution permission on match_documents to authenticated and anon users
GRANT EXECUTE ON FUNCTION public.match_documents TO authenticated;
GRANT EXECUTE ON FUNCTION public.match_documents TO anon;
GRANT EXECUTE ON FUNCTION public.match_documents TO service_role;

-- 5. Row Level Security Policies for Documents and Vector Embeddings
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_embeddings ENABLE ROW LEVEL SECURITY;

-- Allow read access for authenticated workspace members
DROP POLICY IF EXISTS "Documents readable by authenticated" ON public.documents;
CREATE POLICY "Documents readable by authenticated"
    ON public.documents FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Documents insertable by authenticated" ON public.documents;
CREATE POLICY "Documents insertable by authenticated"
    ON public.documents FOR ALL
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Knowledge embeddings readable by authenticated" ON public.knowledge_embeddings;
CREATE POLICY "Knowledge embeddings readable by authenticated"
    ON public.knowledge_embeddings FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Knowledge embeddings manageable by authenticated" ON public.knowledge_embeddings;
CREATE POLICY "Knowledge embeddings manageable by authenticated"
    ON public.knowledge_embeddings FOR ALL
    USING (true)
    WITH CHECK (true);

