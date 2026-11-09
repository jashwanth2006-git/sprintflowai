import { apiClient } from './apiClient';
import { 
  KnowledgeDocument, 
  KnowledgeCollection, 
  KnowledgeConversation, 
  KnowledgeMessage, 
  KnowledgeAnalytics,
  KnowledgeChunk 
} from '@/types';

export const knowledgeService = {
  async getDocuments(params?: {
    workspaceId?: string;
    projectId?: string;
    collectionId?: string;
    category?: string;
    indexingStatus?: string;
    search?: string;
  }): Promise<KnowledgeDocument[]> {
    const query = new URLSearchParams();
    if (params?.workspaceId) query.set('workspaceId', params.workspaceId);
    if (params?.projectId) query.set('projectId', params.projectId);
    if (params?.collectionId) query.set('collectionId', params.collectionId);
    if (params?.category) query.set('category', params.category);
    if (params?.indexingStatus) query.set('indexingStatus', params.indexingStatus);
    if (params?.search) query.set('search', params.search);

    const res = await apiClient.get<KnowledgeDocument[]>(`/knowledge/documents?${query.toString()}`);
    return res.data;
  },

  async getDocumentById(id: string): Promise<KnowledgeDocument> {
    const res = await apiClient.get<KnowledgeDocument>(`/knowledge/documents/${id}`);
    return res.data;
  },

  async createDocument(data: Partial<KnowledgeDocument>): Promise<KnowledgeDocument> {
    const res = await apiClient.post<KnowledgeDocument>('/knowledge/documents', data);
    return res.data;
  },

  async deleteDocument(id: string): Promise<void> {
    await apiClient.delete(`/knowledge/documents/${id}`);
  },

  async indexDocument(id: string): Promise<{ doc: KnowledgeDocument; chunksCount: number }> {
    const res = await apiClient.post<{ doc: KnowledgeDocument; chunksCount: number }>(`/knowledge/documents/${id}/index`);
    return res.data;
  },

  async search(params: {
    query: string;
    workspaceId?: string;
    projectId?: string;
    limit?: number;
    threshold?: number;
  }): Promise<KnowledgeChunk[]> {
    const res = await apiClient.post<KnowledgeChunk[]>('/knowledge/search', params);
    return res.data;
  },

  async chat(params: {
    message: string;
    conversationId?: string;
    workspaceId?: string;
    projectId?: string;
  }): Promise<{
    conversationId: string;
    message: KnowledgeMessage;
    contextChunksUsed: number;
  }> {
    const res = await apiClient.post<{
      conversationId: string;
      message: KnowledgeMessage;
      contextChunksUsed: number;
    }>('/knowledge/chat', params);
    return res.data;
  },

  async getCollections(workspaceId?: string): Promise<KnowledgeCollection[]> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<KnowledgeCollection[]>(`/knowledge/collections${query}`);
    return res.data;
  },

  async createCollection(data: Partial<KnowledgeCollection>): Promise<KnowledgeCollection> {
    const res = await apiClient.post<KnowledgeCollection>('/knowledge/collections', data);
    return res.data;
  },

  async getConversations(workspaceId?: string): Promise<KnowledgeConversation[]> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<KnowledgeConversation[]>(`/knowledge/conversations${query}`);
    return res.data;
  },

  async getConversationMessages(id: string): Promise<KnowledgeMessage[]> {
    const res = await apiClient.get<KnowledgeMessage[]>(`/knowledge/conversations/${id}/messages`);
    return res.data;
  },

  async submitFeedback(messageId: string, feedback: 'thumbs_up' | 'thumbs_down'): Promise<void> {
    await apiClient.post('/knowledge/feedback', { messageId, feedback });
  },

  async getAnalytics(workspaceId?: string): Promise<KnowledgeAnalytics> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<KnowledgeAnalytics>(`/knowledge/analytics${query}`);
    return res.data;
  },
};
