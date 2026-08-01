import React, { useEffect, useState } from 'react';
import { fetchApi } from '../api/client';
import { Document } from '../types';

interface InspectorProps {
  userId: number;
  document: Document;
  onBack: () => void;
}

export const DocumentInspectorPage: React.FC<InspectorProps> = ({ userId, document, onBack }) => {
  const [chunks, setChunks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchApi(`/documents/chunks/${userId}/${document.doc_id}`)
      .then((data) => {
        setChunks(data.chunks || []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, [userId, document]);

  return (
    <div className="flex-1 w-full max-w-4xl flex flex-col min-h-0 space-y-3 overflow-y-auto pr-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl shadow-sm flex-shrink-0">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white truncate max-w-md">{document.filename}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {(document.file_size / 1024).toFixed(1)} KB • {document.chunk_count} Assembled Vector Chunks
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="bg-slate-100 dark:bg-[#20222c] hover:bg-slate-200 dark:hover:bg-[#282a38] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 text-xs px-4 py-2 rounded-xl font-medium transition flex-shrink-0"
        >
          ← Back to Knowledge
        </button>
      </div>

      {isLoading ? (
        <div className="text-xs text-slate-500 text-center py-12 animate-pulse font-mono">
          Assembling document chunks...
        </div>
      ) : (
        <div className="space-y-[-1px] bg-slate-100 dark:bg-[#121318] p-3 sm:p-4 rounded-2xl border border-slate-300 dark:border-[#232530] flex-1">
          {chunks.map((chk, idx) => (
            <div 
              key={idx}
              className={`bg-white dark:bg-[#181920] border border-slate-300 dark:border-[#2e3040] p-3 sm:p-4 text-xs space-y-2 relative shadow-sm transition hover:z-10 hover:border-indigo-500 ${
                idx === 0 ? 'rounded-t-xl' : ''
              } ${idx === chunks.length - 1 ? 'rounded-b-xl' : ''}`}
            >
              <div className="flex justify-between items-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-[#2a2c3a] pb-1.5">
                <span className="font-mono text-indigo-600 dark:text-indigo-400">chunk {chk.chunk_index + 1}</span>
                <span className="font-mono">{chk.length} characters</span>
              </div>
              <div className="text-slate-800 dark:text-slate-200 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all word-break-all pl-2 border-l-2 border-slate-300 dark:border-[#2a2c3a]">
                {chk.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};