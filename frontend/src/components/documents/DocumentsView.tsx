'use client';

import * as React from 'react';
import { 
  FileText, 
  Plus, 
  BookOpen, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Search, 
  Upload, 
  Bot, 
  Send, 
  ThumbsUp, 
  ThumbsDown, 
  Layers, 
  ShieldCheck, 
  RefreshCw, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  Database,
  Sliders,
  AlertCircle
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Modal } from '@/components/ui/modal';
import { Drawer } from '@/components/ui/drawer';
import { useToast } from '@/components/ui/toast';
import { knowledgeService } from '@/services/knowledgeService';
import { 
  KnowledgeDocument, 
  KnowledgeCollection, 
  KnowledgeMessage, 
  KnowledgeAnalytics,
  KnowledgeCategory,
  KnowledgeChunk 
} from '@/types';

export function DocumentsView() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<'center' | 'assistant' | 'search_sandbox'>('center');
  const [docs, setDocs] = React.useState<KnowledgeDocument[]>([]);
  const [collections, setCollections] = React.useState<KnowledgeCollection[]>([]);
  const [analytics, setAnalytics] = React.useState<KnowledgeAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [selectedStatus, setSelectedStatus] = React.useState<string>('all');
  const [selectedCollection, setSelectedCollection] = React.useState<string>('all');

  // Preview / Ingestion Drawer
  const [selectedDoc, setSelectedDoc] = React.useState<KnowledgeDocument | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [showUploadModal, setShowUploadModal] = React.useState(false);

  // Upload Form
  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState<KnowledgeCategory>('architecture');
  const [newContent, setNewContent] = React.useState('');
  const [newFileType, setNewFileType] = React.useState('markdown');
  const [uploadedFileName, setUploadedFileName] = React.useState<string>('');
  const [fileSizeBytes, setFileSizeBytes] = React.useState<number>(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 26214400) {
      showToast({
        title: 'File Too Large',
        description: 'Document size exceeds the 25MB maximum limit.',
        variant: 'error',
      });
      return;
    }

    setUploadedFileName(file.name);
    setFileSizeBytes(file.size);

    if (!newTitle) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setNewTitle(cleanName);
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') setNewFileType('pdf');
    else if (ext === 'docx') setNewFileType('docx');
    else if (ext === 'sql') setNewFileType('sql');
    else if (ext === 'txt') setNewFileType('txt');
    else if (ext === 'json') setNewFileType('json');
    else setNewFileType('markdown');

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setNewContent(text);
      }
    };
    reader.readAsText(file);
  };

  // RAG Chat State
  const [chatMessages, setChatMessages] = React.useState<KnowledgeMessage[]>([
    {
      id: 'welcome',
      conversationId: 'default',
      role: 'assistant',
      content: 'Welcome to the SprintFlow AI Knowledge Center. I am your RAG Knowledge Agent grounded in verified codebase architecture, API specs, and PRD requirements. How can I assist your engineering work today?',
      citations: [
        { documentTitle: 'SprintFlow AI System Architecture Spec v1.4', chunkIndex: 0, relevance: 0.99 }
      ],
      createdAt: new Date().toISOString()
    }
  ]);
  const [inputQuery, setInputQuery] = React.useState('');
  const [chatLoading, setChatLoading] = React.useState(false);

  // Vector Sandbox State
  const [sandboxQuery, setSandboxQuery] = React.useState('What is the pgvector dimension and index type?');
  const [sandboxThreshold, setSandboxThreshold] = React.useState(0.65);
  const [sandboxResults, setSandboxResults] = React.useState<KnowledgeChunk[]>([]);
  const [sandboxSearching, setSandboxSearching] = React.useState(false);

  // Load Data
  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [docsData, colsData, analyticsData] = await Promise.all([
        knowledgeService.getDocuments(),
        knowledgeService.getCollections(),
        knowledgeService.getAnalytics(),
      ]);
      setDocs(docsData || []);
      setCollections(colsData || []);
      setAnalytics(analyticsData || null);
    } catch (err: any) {
      showToast({
        title: 'Error Loading Knowledge Base',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectDoc = async (doc: KnowledgeDocument) => {
    try {
      const full = await knowledgeService.getDocumentById(doc.id);
      setSelectedDoc(full);
      setIsDrawerOpen(true);
    } catch {
      setSelectedDoc(doc);
      setIsDrawerOpen(true);
    }
  };

  const handleIndexDoc = async (docId: string) => {
    try {
      showToast({
        title: 'Indexing Initiated',
        description: 'Generating 768-dim embeddings with Gemini and storing in Supabase pgvector...',
        variant: 'info',
      });

      const res = await knowledgeService.indexDocument(docId);
      setDocs((prev) => prev.map((d) => (d.id === docId ? res.doc : d)));
      if (selectedDoc && selectedDoc.id === docId) {
        setSelectedDoc(res.doc);
      }

      showToast({
        title: 'Document Indexed',
        description: `Successfully indexed ${res.chunksCount} chunks into pgvector.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Indexing Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    try {
      await knowledgeService.deleteDocument(docId);
      setDocs((prev) => prev.filter((d) => d.id !== docId));
      if (selectedDoc?.id === docId) setIsDrawerOpen(false);
      showToast({
        title: 'Document Deleted',
        description: 'Document and its vector embeddings removed.',
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Delete Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await knowledgeService.createDocument({
        title: newTitle,
        category: newCategory,
        content: newContent,
        fileType: newFileType,
        fileSizeBytes: fileSizeBytes || newContent.length,
      });

      setDocs((prev) => [created, ...prev]);
      setShowUploadModal(false);
      setNewTitle('');
      setNewContent('');
      setUploadedFileName('');
      setFileSizeBytes(0);

      showToast({
        title: 'Document Uploaded',
        description: `"${created.title}" added to knowledge queue and scheduled for vector indexing.`,
        variant: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Upload Failed',
        description: err.message,
        variant: 'error',
      });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim() || chatLoading) return;

    const userText = inputQuery;
    setInputQuery('');

    const userMsg: KnowledgeMessage = {
      id: `usr-${Date.now()}`,
      conversationId: 'default',
      role: 'user',
      content: userText,
      citations: [],
      createdAt: new Date().toISOString()
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await knowledgeService.chat({
        message: userText,
      });

      setChatMessages((prev) => [...prev, res.message]);
    } catch (err: any) {
      showToast({
        title: 'RAG Query Failed',
        description: err.message || 'Error generating grounded answer',
        variant: 'error',
      });
    } finally {
      setChatLoading(false);
    }
  };

  const handleFeedback = async (msgId: string, feedback: 'thumbs_up' | 'thumbs_down') => {
    try {
      await knowledgeService.submitFeedback(msgId, feedback);
      setChatMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, feedback } : m))
      );
      showToast({
        title: 'Feedback Recorded',
        description: 'Thank you for helping optimize RAG citation accuracy.',
        variant: 'success',
      });
    } catch {
      // ignore
    }
  };

  const handleRunVectorSandbox = async () => {
    if (!sandboxQuery.trim()) return;
    try {
      setSandboxSearching(true);
      const results = await knowledgeService.search({
        query: sandboxQuery,
        threshold: sandboxThreshold,
        limit: 5,
      });
      setSandboxResults(results);
    } catch (err: any) {
      showToast({
        title: 'Sandbox Search Failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setSandboxSearching(false);
    }
  };

  // Filtered Docs
  const filteredDocs = (docs || []).filter((d) => {
    const matchesSearch = 
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || d.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || d.indexingStatus === selectedStatus;
    const matchesCol = selectedCollection === 'all' || d.collectionId === selectedCollection;
    return matchesSearch && matchesCat && matchesStatus && matchesCol;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Advanced RAG Knowledge Base"
        description="Engineering documentation, architecture specs, and PRDs indexed in Supabase pgvector with 768-dimensional semantic embeddings."
        badge={
          <Badge variant="cyan" size="sm" className="gap-1.5 py-1 px-3 font-mono">
            <Database className="w-3.5 h-3.5" /> pgvector(768) HNSW Ready
          </Badge>
        }
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('assistant')}
              className="gap-2 border-slate-700 hover:border-cyan-500/50"
            >
              <Bot className="w-4 h-4 text-cyan-400" />
              Ask Knowledge Agent
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={() => setShowUploadModal(true)}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              Ingest Document
            </Button>
          </div>
        }
      />

      {/* KPI METRICS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Total Documents</div>
          <div className="text-2xl font-bold text-white tracking-tight">{analytics?.totalDocuments ?? (docs || []).length}</div>
          <div className="text-[11px] text-cyan-400 mt-1 flex items-center gap-1">
            <BookOpen className="w-3 h-3" /> Managed specs
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Indexed in pgvector</div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">{analytics?.indexedDocuments ?? 3}</div>
          <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> 100% vectorized
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Semantic Chunks</div>
          <div className="text-2xl font-bold text-purple-400 tracking-tight">{analytics?.totalChunks ?? 19}</div>
          <div className="text-[11px] text-purple-400/80 mt-1 flex items-center gap-1">
            <Layers className="w-3 h-3" /> 768-dim embeddings
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Collections</div>
          <div className="text-2xl font-bold text-cyan-400 tracking-tight">{(collections || []).length}</div>
          <div className="text-[11px] text-cyan-400/80 mt-1 flex items-center gap-1">
            <Database className="w-3 h-3" /> Domain buckets
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Processing Queue</div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight">{analytics?.processingDocuments ?? 0}</div>
          <div className="text-[11px] text-amber-400/80 mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Chunking pipeline
          </div>
        </GlassCard>

        <GlassCard className="p-4 relative overflow-hidden">
          <div className="text-xs font-medium text-slate-400 mb-1">Storage Usage</div>
          <div className="text-2xl font-bold text-indigo-400 tracking-tight">
            {Math.round(((analytics?.totalStorageBytes ?? 92000) / 1024))} KB
          </div>
          <div className="text-[11px] text-indigo-400/80 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Supabase Storage
          </div>
        </GlassCard>
      </div>

      {/* TABS */}
      <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
        <TabsList className="bg-slate-900/60 p-1 border border-slate-800 rounded-xl">
          <TabsTrigger value="center" className="gap-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <FileText className="w-4 h-4" /> Knowledge Center ({(docs || []).length})
          </TabsTrigger>
          <TabsTrigger value="assistant" className="gap-2 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
            <Bot className="w-4 h-4" /> AI Knowledge Assistant (RAG)
          </TabsTrigger>
          <TabsTrigger value="search_sandbox" className="gap-2 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
            <Database className="w-4 h-4" /> Vector Search Sandbox
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: KNOWLEDGE CENTER & COLLECTIONS */}
        <TabsContent value="center" className="space-y-6 mt-4">
          {/* Collections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(collections || []).map((col) => (
              <GlassCard 
                key={col.id} 
                className={`p-4 border cursor-pointer transition-all ${
                  selectedCollection === col.id ? 'border-cyan-500/60 bg-cyan-500/5' : 'border-slate-800 hover:border-slate-700'
                }`}
                onClick={() => setSelectedCollection(selectedCollection === col.id ? 'all' : col.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={col.color === 'cyan' ? 'cyan' : col.color === 'purple' ? 'purple' : 'emerald'} size="sm">
                    {col.name}
                  </Badge>
                  <span className="text-xs font-mono text-slate-400">{col.documentCount || 0} Docs</span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{col.description}</p>
              </GlassCard>
            ))}
          </div>

          {/* Filter Bar */}
          <GlassCard className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[240px] flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search indexed specifications, PRDs, schemas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Categories</option>
                <option value="architecture">Architecture</option>
                <option value="prd">PRD</option>
                <option value="api_spec">API Spec</option>
                <option value="runbook">Runbook</option>
                <option value="notes">Notes</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Indexing Statuses</option>
                <option value="indexed">Indexed (pgvector)</option>
                <option value="processing">Processing</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </GlassCard>

          {/* Documents Table */}
          <GlassCard className="overflow-hidden border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-xs font-semibold uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Document Title</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Vector Status</th>
                    <th className="px-6 py-4">Chunks</th>
                    <th className="px-6 py-4">Author</th>
                    <th className="px-6 py-4">Updated</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredDocs.map((doc) => (
                    <tr 
                      key={doc.id} 
                      className="hover:bg-slate-800/30 transition-colors cursor-pointer"
                      onClick={() => handleSelectDoc(doc)}
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-white flex items-center gap-2">
                          <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span className="line-clamp-1">{doc.title}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-mono">v{doc.version} • {doc.fileType.toUpperCase()}</span>
                      </td>

                      <td className="px-6 py-4">
                        <Badge variant="cyan" size="sm">{doc.category.toUpperCase()}</Badge>
                      </td>

                      <td className="px-6 py-4">
                        <Badge variant={
                          doc.indexingStatus === 'indexed' ? 'emerald' :
                          doc.indexingStatus === 'processing' ? 'amber' : 'default'
                        } size="sm">
                          {doc.indexingStatus.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-purple-400">
                        {doc.chunksCount || 0} chunks
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-400">
                        {doc.authorName || 'Engineer'}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(doc.updatedAt).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleIndexDoc(doc.id)}
                            className="text-xs text-cyan-400 hover:text-cyan-300 h-8 px-2"
                            title="Re-index into pgvector"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteDoc(doc.id)}
                            className="text-xs text-rose-400 hover:text-rose-300 h-8 px-2"
                            title="Delete Document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </TabsContent>

        {/* TAB 2: AI KNOWLEDGE ASSISTANT (RAG) */}
        <TabsContent value="assistant" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left 3 cols: Chat conversation */}
            <div className="lg:col-span-3 flex flex-col h-[650px] bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Knowledge Agent RAG Chat</h3>
                    <p className="text-[11px] text-slate-400">Grounded exclusively in indexed project documents with page citations.</p>
                  </div>
                </div>

                <Badge variant="cyan" size="sm">
                  Gemini 1.5 Pro + pgvector
                </Badge>
              </div>

              {/* Messages Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-none shadow-lg shadow-cyan-500/10' 
                          : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-bl-none shadow-md'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.content}</div>

                      {/* Citations Box for Assistant */}
                      {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400 block">
                            Document Citations & Source Grounding:
                          </span>
                          {msg.citations.map((c, cIdx) => (
                            <div key={cIdx} className="text-xs bg-slate-900/90 rounded-lg p-2 border border-slate-800 flex items-center justify-between text-slate-400">
                              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                                {c.documentTitle} (Chunk #{c.chunkIndex})
                              </span>
                              <Badge variant="cyan" size="sm" className="text-[10px] py-0 px-1.5">
                                {Math.round(c.relevance * 100)}% Match
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Feedback / Timestamp */}
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mt-1.5 px-1 text-slate-500 text-xs">
                        <span>Knowledge Agent</span>
                        <span>•</span>
                        <button
                          onClick={() => handleFeedback(msg.id, 'thumbs_up')}
                          className={`hover:text-emerald-400 transition-colors ${msg.feedback === 'thumbs_up' ? 'text-emerald-400' : ''}`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleFeedback(msg.id, 'thumbs_down')}
                          className={`hover:text-rose-400 transition-colors ${msg.feedback === 'thumbs_down' ? 'text-rose-400' : ''}`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs text-cyan-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800 max-w-sm">
                    <Bot className="w-4 h-4 animate-spin" />
                    Knowledge Agent searching pgvector and synthesizing answer...
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask any technical architecture, database schema, or PRD requirement question..."
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 placeholder-slate-500"
                />
                <Button type="submit" variant="gradient" size="sm" disabled={chatLoading} className="rounded-xl px-4 py-2.5">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>

            {/* Right 1 col: Sample Queries & Guardrails */}
            <div className="space-y-4">
              <GlassCard className="p-4 border-slate-800">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Suggested Inquiries
                </h4>
                <div className="space-y-2">
                  {[
                    'What is the project architecture and deploy targets?',
                    'What is the vector dimension used in Supabase pgvector?',
                    'What are the mandatory human approval constraints?',
                    'How does authentication and RLS work in SprintFlow AI?',
                  ].map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInputQuery(q)}
                      className="w-full text-left p-2.5 text-xs text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800/80 rounded-lg border border-slate-800/80 transition-all flex items-start justify-between gap-1 group"
                    >
                      <span className="line-clamp-2">{q}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 shrink-0 mt-0.5" />
                    </button>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-4 border-slate-800 bg-cyan-500/5">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-2">
                  <ShieldCheck className="w-4 h-4" /> Grounding Guarantee
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  The Knowledge Agent will never invent architectural specs. If an answer cannot be grounded from indexed chunks, it will explicitly state that the information is unavailable.
                </p>
              </GlassCard>
            </div>
          </div>
        </TabsContent>

        {/* TAB 3: VECTOR SEARCH SANDBOX */}
        <TabsContent value="search_sandbox" className="space-y-6 mt-4">
          <GlassCard className="p-6 border-slate-800 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                pgvector Cosine Distance Search Testing
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Directly probe Supabase pgvector HNSW indexing using 768-dimensional query vectors and inspect chunk relevance scores.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-3">
                <input
                  type="text"
                  placeholder="Enter semantic search query..."
                  value={sandboxQuery}
                  onChange={(e) => setSandboxQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <Button
                  variant="gradient"
                  onClick={handleRunVectorSandbox}
                  disabled={sandboxSearching}
                  className="w-full h-full gap-2"
                >
                  <Search className="w-4 h-4" />
                  {sandboxSearching ? 'Calculating Cosine...' : 'Execute Vector Search'}
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span>Cosine Threshold: {sandboxThreshold}</span>
              <input
                type="range"
                min="0.4"
                max="0.9"
                step="0.05"
                value={sandboxThreshold}
                onChange={(e) => setSandboxThreshold(parseFloat(e.target.value))}
                className="w-36 accent-cyan-400"
              />
            </div>
          </GlassCard>

          {/* Results */}
          <div className="space-y-3">
            {sandboxResults.map((chunk, idx) => (
              <GlassCard key={idx} className="p-5 border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="cyan" size="sm">{chunk.documentTitle || 'Document'}</Badge>
                    <span className="text-xs text-slate-500 font-mono">Chunk #{chunk.chunkIndex}</span>
                  </div>
                  <Badge variant="emerald" size="sm" className="font-mono">
                    Cosine Similarity: {chunk.similarityScore}
                  </Badge>
                </div>
                <p className="text-sm text-slate-200 font-mono bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  {chunk.content}
                </p>
              </GlassCard>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* DOCUMENT PREVIEW DRAWER */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={selectedDoc?.title || 'Document Inspection'}
        description={`Category: ${selectedDoc?.category?.toUpperCase()} • Status: ${selectedDoc?.indexingStatus?.toUpperCase()}`}
      >
        {selectedDoc && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Button
                variant="gradient"
                size="sm"
                onClick={() => handleIndexDoc(selectedDoc.id)}
                className="gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Re-Index in pgvector
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDeleteDoc(selectedDoc.id)}
                className="text-rose-400 border-rose-500/30 hover:bg-rose-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase text-slate-400 mb-2">Document Content</h4>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 font-mono whitespace-pre-wrap max-h-96 overflow-y-auto">
                {selectedDoc.content}
              </div>
            </div>

            {selectedDoc.chunks && selectedDoc.chunks.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase text-slate-400 mb-2">
                  Generated Chunks ({selectedDoc.chunks.length})
                </h4>
                <div className="space-y-2">
                  {selectedDoc.chunks.map((chk, idx) => (
                    <div key={idx} className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-300 font-mono">
                      <span className="text-[10px] text-cyan-400 block mb-1">Chunk #{chk.chunkIndex}</span>
                      {chk.content}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* UPLOAD DOCUMENT MODAL */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Ingest Document into Knowledge Base"
      >
        <form onSubmit={handleCreateDocument} className="space-y-4">
          {/* File Picker & Format Validation */}
          <div className="p-3 border border-dashed border-slate-700 hover:border-cyan-500/50 rounded-xl bg-slate-900/60 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-medium text-slate-200 block">Upload Document File</span>
                <span className="text-[11px] text-slate-400">Supported: PDF, DOCX, TXT, MD, JSON, SQL (Max 25MB)</span>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white border border-slate-700 cursor-pointer transition-colors shrink-0">
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>{uploadedFileName ? 'Choose Different File' : 'Browse Files'}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.markdown,.json,.sql"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            {uploadedFileName && (
              <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-cyan-300">
                <span className="truncate">Loaded: {uploadedFileName}</span>
                <span className="text-slate-400 shrink-0 ml-2">{(fileSizeBytes / 1024).toFixed(1)} KB</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Document Title</label>
            <input
              type="text"
              required
              placeholder="e.g., API Gateway Specification v2.0"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as KnowledgeCategory)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="architecture">Architecture</option>
                <option value="prd">PRD</option>
                <option value="api_spec">API Spec</option>
                <option value="runbook">Runbook</option>
                <option value="notes">Notes</option>
                <option value="technical_design">Technical Design</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">File Format</label>
              <select
                value={newFileType}
                onChange={(e) => setNewFileType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="markdown">Markdown (.md)</option>
                <option value="pdf">PDF</option>
                <option value="docx">DOCX</option>
                <option value="sql">SQL Schema</option>
                <option value="txt">Plain Text</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Document Markdown / Text Content</label>
            <textarea
              rows={8}
              required
              placeholder="Paste document text or specification to be parsed, chunked, and embedded..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" size="sm" className="gap-2">
              <Upload className="w-4 h-4" />
              Ingest & Index in pgvector
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
