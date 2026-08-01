import React, { useState, useRef, useEffect } from 'react';
import { Message, Document } from '../types';
import { SourceDetailModal } from '../modals/SourceDetailModal';

interface ChatProps {
  messages: Message[];
  onSendMessage: (text: string, model: string, embeddingModel: string) => void;
  isLoading: boolean;
  selectedModel: string;
  onSelectModel: (model: string) => void;
  selectedEmbedding: string;
  onSelectEmbedding: (emb: string) => void;
  documents: Document[];
  latestMetrics: any;
}

export const ChatPage: React.FC<ChatProps> = ({
  messages,
  onSendMessage,
  isLoading,
  selectedModel,
  onSelectModel,
  selectedEmbedding,
  onSelectEmbedding,
  documents,
  latestMetrics,
}) => {
  const [inputText, setInputText] = useState('');
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [showEmbeddingPicker, setShowEmbeddingPicker] = useState(false);
  const [selectedSource, setSelectedSource] = useState<any>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const modelPickerRef = useRef<HTMLDivElement>(null);
  const embeddingPickerRef = useRef<HTMLDivElement>(null);

  const modelOptions = [
    { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B (Groq)' },
    { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (Google)' },
    { id: 'openrouter/free', label: 'OpenRouter Free Auto-Router' },
    { id: 'gpt-4o-mini', label: 'GPT-4o Mini (Puter AI - Free)' },
    { id: 'claude-3-5-sonnet', label: 'Claude 3.5 Sonnet (Puter AI - Free)' },
  ];

  const embeddingOptions = [
    { id: 'fastembed', label: 'FastEmbed BGE (Local ONNX - Free)' },
    { id: 'huggingface', label: 'HuggingFace MiniLM (Free API)' },
    { id: 'openai', label: 'OpenAI text-embedding-3' },
  ];

  // Non-Blocking Outside Click Listener for Pickers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modelPickerRef.current && !modelPickerRef.current.contains(e.target as Node)) {
        setShowModelPicker(false);
      }
      if (embeddingPickerRef.current && !embeddingPickerRef.current.contains(e.target as Node)) {
        setShowEmbeddingPicker(false);
      }
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText, selectedModel, selectedEmbedding);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const isInputEmpty = !inputText.trim();

  return (
    <div className="flex-1 w-full max-w-4xl flex flex-col min-h-0 space-y-3 overflow-hidden">
      {/* Query Telemetry Widget */}
      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] rounded-2xl p-3 shadow-sm flex-shrink-0">
        <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex justify-between">
          <span>Query Telemetry</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold">
            {latestMetrics ? `${latestMetrics.total_latency_ms} ms` : 'Standby'}
          </span>
        </div>
        {latestMetrics ? (
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[11px] text-slate-800 dark:text-slate-300">
              <span>Top Similarity: <strong className="text-emerald-600 dark:text-emerald-500 font-mono font-bold">{(latestMetrics.top_similarity_score * 100).toFixed(1)}%</strong></span>
              <span>Grounding: <strong className="text-purple-600 dark:text-purple-500 font-mono font-bold">{(latestMetrics.grounding_score * 100).toFixed(1)}%</strong></span>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-[#121318] rounded-full overflow-hidden flex">
              <div style={{ width: `${(latestMetrics.embedding_latency_ms / (latestMetrics.total_latency_ms || 1)) * 100}%` }} className="bg-emerald-500 h-full"></div>
              <div style={{ width: `${(latestMetrics.retrieval_latency_ms / (latestMetrics.total_latency_ms || 1)) * 100}%` }} className="bg-indigo-500 h-full"></div>
              <div style={{ width: `${(latestMetrics.generation_latency_ms / (latestMetrics.total_latency_ms || 1)) * 100}%` }} className="bg-purple-500 h-full"></div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-slate-400 py-0.5">Ask a query to view latency and vector score metrics.</div>
        )}
      </div>

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0 flex flex-col">
        {messages.length === 0 ? (
          <div className="my-auto text-center py-6 px-4 border border-dashed border-slate-300 dark:border-[#232530] rounded-2xl bg-white/80 dark:bg-[#181920]/40">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Welcome to Nexus</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Upload PDF, TXT, DOCX, or Markdown files in Knowledge Sources, then ask questions.
              Nexus retrieves top semantic chunks and synthesizes grounded answers.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div 
              key={index}
              className={`flex flex-col max-w-[85%] ${
                msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
              }`}
            >
              <div className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                msg.sender === 'user' 
                  ? 'bg-slate-200 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white' 
                  : 'bg-transparent text-slate-900 dark:text-slate-200'
              }`}>
                {msg.content}
              </div>

              {msg.sender === 'assistant' && msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 w-full bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] rounded-2xl p-3 text-xs space-y-1.5 shadow-sm">
                  <div className="text-emerald-600 dark:text-emerald-500 font-semibold text-[11px] uppercase tracking-wider">
                    Retrieved Sources ({msg.citations.length})
                  </div>
                  {msg.citations.map((c) => (
                    <div 
                      key={c.citation_id} 
                      onClick={() => setSelectedSource({ filename: c.filename, score: c.score, text_snippet: c.text_snippet, chunk_index: c.citation_id })}
                      className="bg-slate-50 dark:bg-[#121318] p-2.5 rounded-xl border border-slate-200 dark:border-[#232530] cursor-pointer hover:border-indigo-500 transition"
                    >
                      <div className="flex justify-between text-slate-600 dark:text-slate-400 font-medium mb-1">
                        <span>Source [{c.citation_id}]: {c.filename}</span>
                        <span className="text-emerald-600 dark:text-emerald-500 font-mono font-bold">Similarity: {(c.score * 100).toFixed(1)}%</span>
                      </div>
                      <div className="text-slate-800 dark:text-slate-300 italic text-[11px] line-clamp-2">
                        "{c.text_snippet}"
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {isLoading && (
          <div className="mr-auto text-xs text-slate-600 dark:text-slate-400 italic bg-white dark:bg-[#181920] p-3 rounded-2xl border border-slate-200 dark:border-[#232530] animate-pulse">
            Searching vector store and generating response...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Control Card */}
      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] rounded-2xl p-3 space-y-3 shadow-xl flex-shrink-0">
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything based on uploaded documents..."
            className="flex-1 bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-sm px-4 py-2.5 rounded-xl outline-none focus:border-indigo-500 transition"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || isInputEmpty}
            className={`w-10 h-10 rounded-xl transition-all duration-200 flex items-center justify-center flex-shrink-0 shadow-sm border ${
              isLoading || isInputEmpty
                ? 'bg-white dark:bg-[#20222c] border-slate-300 dark:border-[#2a2c3a] opacity-60 cursor-not-allowed'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#282a38] dark:hover:bg-[#333647] border-slate-300 dark:border-[#3b3d4f] shadow cursor-pointer'
            }`}
            title="Send Message"
          >
            <svg 
              className={`w-4 h-4 transform rotate-45 transition-colors ${
                isLoading || isInputEmpty
                  ? 'text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
            </svg>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="truncate">RAG Context Vector Index Active</span>
          </div>

          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto justify-end">
            {/* Non-Blocking Embedding Selector Container */}
            <div ref={embeddingPickerRef} className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowEmbeddingPicker(!showEmbeddingPicker);
                  setShowModelPicker(false);
                }}
                className="bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-300 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-medium"
              >
                Embeddings: {embeddingOptions.find(e => e.id === selectedEmbedding)?.label}
              </button>

              {showEmbeddingPicker && (
                <div 
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-full right-0 mb-2 w-56 bg-white dark:bg-[#181920] border border-slate-300 dark:border-[#2a2c3a] rounded-2xl p-1.5 shadow-2xl z-50 space-y-1"
                >
                  {embeddingOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSelectEmbedding(opt.id);
                        setShowEmbeddingPicker(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition ${
                        selectedEmbedding === opt.id 
                          ? 'bg-slate-200 dark:bg-[#282a38] text-slate-900 dark:text-white font-semibold' 
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#20222c]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Non-Blocking LLM Model Selector Container */}
            <div ref={modelPickerRef} className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowModelPicker(!showModelPicker);
                  setShowEmbeddingPicker(false);
                }}
                className="bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-300 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-medium"
              >
                Model: {modelOptions.find(m => m.id === selectedModel)?.label}
              </button>

              {showModelPicker && (
                <div 
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-full right-0 mb-2 w-64 bg-white dark:bg-[#181920] border border-slate-300 dark:border-[#2a2c3a] rounded-2xl p-1.5 shadow-2xl z-50 space-y-1"
                >
                  {modelOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSelectModel(opt.id);
                        setShowModelPicker(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition ${
                        selectedModel === opt.id 
                          ? 'bg-slate-200 dark:bg-[#282a38] text-slate-900 dark:text-white font-semibold' 
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#20222c]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <SourceDetailModal
        isOpen={Boolean(selectedSource)}
        onClose={() => setSelectedSource(null)}
        source={selectedSource}
      />
    </div>
  );
};