import React from 'react';

interface ConfirmProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[250] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div 
        className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#2e3040] rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{message}</p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-100 dark:bg-[#20222c] hover:bg-slate-200 dark:hover:bg-[#282a38] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 text-xs px-4 py-2 rounded-xl font-medium transition"
          >
            Cancel
          </button>
          {/* Soft-Tint Dulled Red Delete Button matching Delete Knowledge Confirmation */}
          <button
            type="button"
            onClick={onConfirm}
            className="bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};