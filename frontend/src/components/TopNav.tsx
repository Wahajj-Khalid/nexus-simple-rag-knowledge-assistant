import React from 'react';

interface TopNavProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  sidebarOpen,
  onToggleSidebar,
}) => {
  return (
    <div className="w-full max-w-4xl flex items-center justify-between mb-4 gap-3">
      <div className="flex items-center gap-3">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="bg-white dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 w-9 h-9 rounded-xl flex items-center justify-center font-bold text-lg hover:bg-slate-100 dark:hover:bg-[#282a38] shadow-sm transition"
            title="Expand Sidebar"
          >
            »
          </button>
        )}
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
            RAG Knowledge Assistant
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Context-aware RAG assistant grounding answers in live user documents.
          </p>
        </div>
      </div>
    </div>
  );
};