import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { ChatPage } from './pages/ChatPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DocumentInspectorPage } from './pages/DocumentInspectorPage';
import { QueryDetailPage } from './pages/QueryDetailPage';
import { AuthPage } from './pages/AuthPage';
import { ProfileModal } from './modals/ProfileModal';
import { ApiKeysModal } from './modals/ApiKeysModal';
import { ConfirmModal } from './modals/ConfirmModal';
import { fetchApi } from './api/client';
import { User, Conversation, Message, Document } from './types';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('nexus_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      return false;
    }
    const saved = localStorage.getItem('nexus_sidebar');
    return saved !== null ? saved === 'true' : true;
  });

  const [activeView, setActiveView] = useState<'chat' | 'knowledge' | 'analytics' | 'doc-inspector' | 'query-detail'>('chat');
  const [inspectDoc, setInspectDoc] = useState<Document | null>(null);
  const [inspectQueryLog, setInspectQueryLog] = useState<any | null>(null);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  
  const [selectedModel, setSelectedModel] = useState<string>('llama-3.3-70b-versatile');
  const [selectedEmbedding, setSelectedEmbedding] = useState<string>('fastembed');
  const [isLoading, setIsLoading] = useState(false);
  const [latestMetrics, setLatestMetrics] = useState<any>(null);

  const [isIdle, setIsIdle] = useState(false);
  const idleTimerRef = useRef<any>(null);

  const [showProfile, setShowProfile] = useState(false);
  const [showApiKeys, setShowApiKeys] = useState(false);

  const [confirmConfig, setConfirmConfig] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void } | null>(null);

  const [apiKeys, setApiKeys] = useState({
    groq: '',
    openai: '',
    gemini: '',
    puter: '',
    openrouter: '',
  });

  useEffect(() => {
    const resetIdleTimer = () => {
      setIsIdle(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        setIsIdle(true);
      }, 60000);
    };

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer));
    resetIdleTimer();

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const favicon = document.getElementById('favicon') as HTMLLinkElement;
    if (favicon) {
      favicon.href = theme === 'dark' ? '/favicon_dark.ico' : '/favicon_light.ico';
    }

    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('nexus_token');
      if (token) {
        try {
          const resp = await fetchApi('/auth/me');
          setUser({ id: resp.user_id, username: resp.username });
        } catch (err) {
          localStorage.removeItem('nexus_token');
          setUser(null);
        }
      }
      setIsAuthChecking(false);
    };

    restoreSession();
  }, []);

  useEffect(() => {
    if (user) {
      loadConversations();
      loadDocuments();
    }
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;
    try {
      const list = await fetchApi(`/rag/conversations/${user.id}`);
      setConversations(list);
    } catch (err) {
      console.error(err);
    }
  };

  const loadDocuments = async () => {
    if (!user) return;
    try {
      const list = await fetchApi(`/documents/list/${user.id}`);
      setDocuments(list);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectConversation = async (convId: string) => {
    setActiveConvId(convId);
    try {
      const msgs = await fetchApi(`/rag/conversation/${convId}`);
      setMessages(msgs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
    setLatestMetrics(null);
  };

  const handleSendMessage = async (text: string, model: string, embeddingModel: string) => {
    if (!user) return;

    const userMsg: Message = { sender: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const resp = await fetchApi('/rag/query', {
        method: 'POST',
        body: JSON.stringify({
          user_id: user.id,
          conv_id: activeConvId,
          query: text,
          model_name: model,
          embedding_provider: embeddingModel,
          api_keys: {
            groq_api_key: apiKeys.groq,
            openai_api_key: apiKeys.openai,
            gemini_api_key: apiKeys.gemini,
            puter_api_key: apiKeys.puter,
            openrouter_api_key: apiKeys.openrouter,
          },
        }),
      });

      if (!activeConvId) {
        setActiveConvId(resp.conv_id);
        loadConversations();
      }

      const assistantMsg: Message = {
        sender: 'assistant',
        content: resp.answer,
        citations: resp.citations,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setLatestMetrics(resp.metrics);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', content: `Error executing RAG pipeline: ${err.message}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadDocument = async (file: File, embeddingProvider: string) => {
    if (!user) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('embedding_provider', embeddingProvider);

    const token = localStorage.getItem('nexus_token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ detail: 'Failed to upload document.' }));
      throw new Error(errorData.detail || 'Failed to upload document.');
    }

    await loadDocuments();
  };

  const handleDeleteDocument = async (docId: string): Promise<void> => {
    if (!user) return;
    setConfirmConfig({
      isOpen: true,
      title: 'Delete Document?',
      message: 'This document and its vector embeddings will be permanently removed.',
      onConfirm: async () => {
        await fetchApi(`/documents/delete/${user.id}/${docId}`, { method: 'DELETE' });
        await loadDocuments();
        setConfirmConfig(null);
      },
    });
  };

  const handleClearAllDocuments = async (): Promise<void> => {
    if (!user) return;
    setConfirmConfig({
      isOpen: true,
      title: 'Clear All Documents?',
      message: 'All documents in your knowledge base and vector index will be permanently deleted.',
      onConfirm: async () => {
        await fetchApi(`/documents/clear-all/${user.id}`, { method: 'DELETE' });
        await loadDocuments();
        setConfirmConfig(null);
      },
    });
  };

  const handleRenameConversation = async (convId: string, newTitle: string) => {
    await fetchApi('/rag/conversation/rename', {
      method: 'POST',
      body: JSON.stringify({ conv_id: convId, new_title: newTitle }),
    });
    await loadConversations();
  };

  const handleDeleteConversation = (convId: string) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Delete Conversation?',
      message: 'Are you sure you want to delete this chat history?',
      onConfirm: async () => {
        await fetchApi(`/rag/conversation/${convId}`, { method: 'DELETE' });
        if (activeConvId === convId) {
          handleNewChat();
        }
        await loadConversations();
        setConfirmConfig(null);
      },
    });
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('nexus_theme', nextTheme);
  };

  const toggleSidebar = () => {
    const nextState = !sidebarOpen;
    setSidebarOpen(nextState);
    if (window.innerWidth > 768) {
      localStorage.setItem('nexus_sidebar', String(nextState));
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('nexus_token');
    setUser(null);
    setConversations([]);
    setMessages([]);
    setActiveConvId(null);
    setApiKeys({ groq: '', openai: '', gemini: '', puter: '', openrouter: '' });
  };

  if (isAuthChecking) {
    return (
      <div className="h-screen w-screen bg-[#121318] flex items-center justify-center text-xs text-slate-400 font-mono animate-pulse">
        Restoring session...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onSuccess={setUser} theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${theme === 'dark' ? 'bg-[#121318] text-white' : 'bg-[#f8fafc] text-[#0f172a]'}`}>
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        conversations={conversations}
        activeConvId={activeConvId}
        onSelectConv={handleSelectConversation}
        onNewChat={handleNewChat}
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenProfile={() => setShowProfile(true)}
        onOpenApiKeys={() => setShowApiKeys(true)}
        onSignOut={handleSignOut}
        onRenameConv={handleRenameConversation}
        onDeleteConv={handleDeleteConversation}
        username={user.username}
        isIdle={isIdle}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1 flex flex-col items-center p-4 md:p-6 h-full overflow-hidden">
        <TopNav
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
        />

        {activeView === 'chat' && (
          <ChatPage
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            selectedEmbedding={selectedEmbedding}
            onSelectEmbedding={setSelectedEmbedding}
            documents={documents}
            latestMetrics={latestMetrics}
          />
        )}

        {activeView === 'knowledge' && (
          <KnowledgePage
            documents={documents}
            selectedEmbedding={selectedEmbedding}
            onSelectEmbedding={setSelectedEmbedding}
            onUpload={handleUploadDocument}
            onDelete={handleDeleteDocument}
            onClearAll={handleClearAllDocuments}
            onInspectDocument={(doc) => {
              setInspectDoc(doc);
              setActiveView('doc-inspector');
            }}
          />
        )}

        {activeView === 'doc-inspector' && inspectDoc && (
          <DocumentInspectorPage
            userId={user.id}
            document={inspectDoc}
            onBack={() => setActiveView('knowledge')}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsPage
            userId={user.id}
            onSelectQueryLog={(log) => {
              setInspectQueryLog(log);
              setActiveView('query-detail');
            }}
          />
        )}

        {activeView === 'query-detail' && inspectQueryLog && (
          <QueryDetailPage
            log={inspectQueryLog}
            onBack={() => setActiveView('analytics')}
          />
        )}
      </main>

      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        userId={user.id}
        currentUsername={user.username}
        onUpdateUsername={(newName) => setUser({ ...user, username: newName })}
      />

      <ApiKeysModal
        isOpen={showApiKeys}
        onClose={() => setShowApiKeys(false)}
        apiKeys={apiKeys}
        onSaveKeys={setApiKeys}
      />

      <ConfirmModal
        isOpen={Boolean(confirmConfig?.isOpen)}
        title={confirmConfig?.title || ''}
        message={confirmConfig?.message || ''}
        onConfirm={confirmConfig?.onConfirm || (() => {})}
        onCancel={() => setConfirmConfig(null)}
      />
    </div>
  );
};