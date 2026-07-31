import React from 'react';

interface SourceDetailProps {
  isOpen: boolean;
  onClose: () => void;
  source: {
    filename: string;
    score?: number;
    text_snippet: string;
    chunk_index?: number;
  } | null;
}

export const SourceDetailModal: React.FC<SourceDetailProps> = ({ isOpen, onClose, source }) => {
  if (!isOpen || !source) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[250] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#2e3040] rounded-2xl w-[92%] sm:w-full max-w-xl p-4 sm:p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start gap-2 border-b border-slate-200 dark:border-[#2a2c3a] pb-3">
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">{source.filename}</h3>
            {source.score !== undefined && (
              <span className="text-[11px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold block mt-0.5">
                Semantic Match Score: {(source.score * 100).toFixed(1)}%
              </span>
            )}
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-bold text-xs sm:text-sm px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#20222c] transition flex-shrink-0"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3 sm:p-4 rounded-xl text-xs text-slate-800 dark:text-slate-200 font-mono leading-relaxed whitespace-pre-wrap break-words">
          {source.text_snippet}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-200 dark:bg-[#20222c] hover:bg-slate-300 dark:hover:bg-[#282a38] text-slate-900 dark:text-white text-xs px-4 py-2 rounded-xl font-medium transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};