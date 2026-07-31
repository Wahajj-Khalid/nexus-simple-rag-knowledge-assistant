import React, { useState, useRef } from 'react';
import { Document } from '../types';

interface DocViewProps {
  documents: Document[];
  onUpload: (file: File) => Promise<void>;
  onDelete: (docId: string) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const KnowledgePage: React.FC<DocViewProps> = ({
  documents,
  onUpload,
  onDelete,
  onClearAll,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ALLOWED_EXTENSIONS = ['.pdf', '.txt', '.docx', '.doc', '.md', '.json', '.csv'];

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
    setErrorMsg('');
    try {
      await onUpload(selectedFile);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to ingest document.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl flex flex-col space-y-6 overflow-y-auto pr-1">
      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-6 rounded-2xl space-y-4 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Knowledge Source Management</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Upload PDF, TXT, DOCX, or Markdown documents to build your vector search index.
        </p>

        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs p-3 rounded-xl font-medium">
            {errorMsg}
          </div>
        )}

        <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-4 rounded-xl space-y-3">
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
              className="w-full sm:w-auto px-6 py-2.5 bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs rounded-xl shadow transition disabled:opacity-50 whitespace-nowrap flex items-center justify-center"
            >
              {isUploading ? 'Ingesting...' : 'Ingest File'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-6 rounded-2xl space-y-4 shadow-sm flex-1">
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
            <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400">No documents ingested in vector database</div>
          ) : (
            documents.map((doc) => (
              <div 
                key={doc.doc_id}
                className="bg-slate-50 dark:bg-[#20222c] border border-slate-200 dark:border-[#2a2c3a] p-4 rounded-xl flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{doc.filename}</div>
                  <div className="text-slate-600 dark:text-slate-400 mt-1">
                    {(doc.file_size / 1024).toFixed(1)} KB • {doc.chunk_count} Chunks • Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(doc.doc_id)}
                  className="bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 px-3.5 py-1.5 rounded-lg text-xs font-medium"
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