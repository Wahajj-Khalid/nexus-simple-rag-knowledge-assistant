import React, { useState, useEffect } from 'react';

interface RenameProps {
  isOpen: boolean;
  currentTitle: string;
  onSave: (newTitle: string) => void;
  onCancel: () => void;
}

export const RenameModal: React.FC<RenameProps> = ({
  isOpen,
  currentTitle,
  onSave,
  onCancel,
}) => {
  const [title, setTitle] = useState(currentTitle);

  useEffect(() => {
    setTitle(currentTitle);
  }, [currentTitle, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSave(title.trim());
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[250] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div 
        className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#2e3040] rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Rename Conversation</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-3 rounded-xl outline-none focus:border-indigo-500"
            placeholder="Enter new title"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="bg-slate-100 dark:bg-[#20222c] hover:bg-slate-200 dark:hover:bg-[#282a38] text-slate-800 dark:text-slate-200 text-xs px-4 py-2 rounded-xl font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#059669] hover:bg-[#047857] text-white text-xs px-4 py-2 rounded-xl font-medium transition shadow"
            >
              Save Title
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};