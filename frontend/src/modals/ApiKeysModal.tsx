import React, { useState } from 'react';

interface ApiKeyProps {
  isOpen: boolean;
  onClose: () => void;
  apiKeys: { groq: string; openai: string; gemini: string };
  onSaveKeys: (keys: { groq: string; openai: string; gemini: string }) => void;
}

export const ApiKeysModal: React.FC<ApiKeyProps> = ({ isOpen, onClose, apiKeys, onSaveKeys }) => {
  const [groqKey, setGroqKey] = useState(apiKeys.groq);
  const [openaiKey, setOpenaiKey] = useState(apiKeys.openai);
  const [geminiKey, setGeminiKey] = useState(apiKeys.gemini);
  const [msg, setMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveKeys({
      groq: groqKey.trim(),
      openai: openaiKey.trim(),
      gemini: geminiKey.trim(),
    });

    setMsg('API keys saved in active session memory.');
    setTimeout(() => {
      setMsg('');
      onClose();
    }, 1200);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#2e3040] rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-[#2a2c3a] pb-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">API Key Settings</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-sm">
            Close
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          Keys are stored strictly in active session memory. They are never saved to local storage or the database.
        </p>

        {msg && <div className="text-xs text-emerald-500 font-semibold">{msg}</div>}

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Groq API Key</label>
            <input
              type="password"
              placeholder="gsk_..."
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">OpenAI API Key</label>
            <input
              type="password"
              placeholder="sk-..."
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Google Gemini API Key</label>
            <input
              type="password"
              placeholder="AIza..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="w-full bg-[#059669] hover:bg-[#047857] text-white text-xs py-2.5 rounded-xl font-semibold transition mt-2"
          >
            Save API Keys
          </button>
        </div>
      </div>
    </div>
  );
};