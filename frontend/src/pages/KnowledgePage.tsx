import React, { useState, useRef, useEffect } from 'react';
import { Document } from '../types';

interface DocViewProps {
  documents: Document[];
  selectedEmbedding: string;
  onSelectEmbedding: (emb: string) => void;
  onUpload: (file: File, embeddingProvider: string) => Promise<void>;
  onDelete: (docId: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onInspectDocument: (doc: Document) => void;
}

export const KnowledgePage: React.FC<DocViewProps> = ({
  documents,
  selectedEmbedding,
  onSelectEmbedding,
  onUpload,
  onDelete,
  onClearAll,
  onInspectDocument,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showEmbeddingPicker, setShowEmbeddingPicker] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const embeddingPickerRef = useRef<HTMLDivElement>(null);

  const ALLOWED_EXTENSIONS = ['.pdf', '.txt', '.docx', '.doc', '.md', '.json', '.csv'];

  const embeddingOptions = [
    { id: 'fastembed', label: 'FastEmbed BGE (Local ONNX - Free)' },
    { id: 'huggingface', label: 'HuggingFace MiniLM (Free API)' },
    { id: 'openai', label: 'OpenAI text-embedding-3' },
  ];

  // Non-Blocking Outside Click Listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (embeddingPickerRef.current && !embeddingPickerRef.current.contains(e.target as Node)) {
        setShowEmbeddingPicker(false);
      }
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setErrorMsg(`File format ${ext} is not supported. Please select a PDF, TXT, DOCX, or Markdown file.`);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    setUploadProgress(15);
    setErrorMsg('');

    const interval = setInterval(() => {
      setUploadProgress((prev) => (prev < 85 ? prev + 20 : prev));
    }, 250);

    try {
      await onUpload(selectedFile, selectedEmbedding);
      setUploadProgress(100);
      setTimeout(() => {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to ingest document.');
      setIsUploading(false);
      setUploadProgress(0);
    } finally {
      clearInterval(interval);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl flex flex-col space-y-3 overflow-y-auto pr-1">
      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl space-y-3 shadow-sm flex-shrink-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Knowledge Source Management</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Upload PDF, TXT, DOCX, or Markdown documents to build your vector search index.
            </p>
          </div>

          {/* Non-Blocking Embedding Selector */}
          <div ref={embeddingPickerRef} className="relative flex-shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowEmbeddingPicker(!showEmbeddingPicker);
              }}
              className="bg-slate-100 dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-300 px-3 py-1.5 rounded-full text-[11px] font-medium transition"
            >
              Embedding Engine: {embeddingOptions.find(e => e.id === selectedEmbedding)?.label}
            </button>

            {showEmbeddingPicker && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full right-0 mt-2 w-60 bg-white dark:bg-[#181920] border border-slate-300 dark:border-[#2a2c3a] rounded-2xl p-1.5 shadow-2xl z-50 space-y-1"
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
        </div>

        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs p-3 rounded-xl font-medium">
            {errorMsg}
          </div>
        )}

        <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3 rounded-xl space-y-3">
          <label className="block text-xs font-semibold text-slate-800 dark:text-slate-300">Upload New Document</label>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <input 
              ref={fileInputRef}
              type="file" 
              onChange={handleFileChange}
              accept=".pdf,.txt,.docx,.md"
              className="block w-full text-xs text-slate-600 dark:text-slate-400 outline-none border-0 focus:ring-0 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-white dark:file:bg-[#20222c] file:text-slate-900 dark:file:text-white border-none shadow-none cursor-pointer"
            />
            <button
              type="button"
              onClick={handleUploadSubmit}
              disabled={!selectedFile || isUploading}
              className="w-full sm:w-auto px-5 py-2 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-xl shadow-sm transition disabled:opacity-50 whitespace-nowrap flex items-center justify-center"
            >
              {isUploading ? 'Ingesting...' : 'Ingest File'}
            </button>
          </div>

          {isUploading && (
            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
                <span>Parsing and Embedding Document</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full bg-slate-200 dark:bg-[#20222c] rounded-full overflow-hidden">
                <div style={{ width: `${uploadProgress}%` }} className="bg-emerald-500 h-full transition-all duration-300"></div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl space-y-3 shadow-sm flex-1 min-h-0">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Active Documents ({documents.length})</h4>
          {documents.length > 0 && (
            <button 
              type="button" 
              onClick={onClearAll}
              className="text-xs text-red-500 hover:underline font-semibold"
            >
              Clear All Documents
            </button>
          )}
        </div>

        <div className="space-y-2">
          {documents.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">No documents ingested in vector database</div>
          ) : (
            documents.map((doc) => (
              <div 
                key={doc.doc_id}
                onClick={() => onInspectDocument(doc)}
                className="bg-slate-50 dark:bg-[#20222c] border border-slate-200 dark:border-[#2a2c3a] p-3 rounded-xl flex items-center justify-between text-xs cursor-pointer hover:border-indigo-500 transition group"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">{doc.filename}</div>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5 text-[11px] truncate">
                    {(doc.file_size / 1024).toFixed(1)} KB • {doc.chunk_count} Chunks • Click to Inspect Assembled Chunks
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(doc.doc_id);
                  }}
                  className="bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 px-3 py-1.5 rounded-xl text-xs font-semibold transition flex-shrink-0"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};