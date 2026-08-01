import React, { useState } from 'react';

interface ApiKeyProps {
  isOpen: boolean;
  onClose: () => void;
  apiKeys: { groq: string; openai: string; gemini: string; puter?: string; openrouter?: string };
  onSaveKeys: (keys: { groq: string; openai: string; gemini: string; puter: string; openrouter: string }) => void;
}

export const ApiKeysModal: React.FC<ApiKeyProps> = ({ isOpen, onClose, apiKeys, onSaveKeys }) => {
  const [groqKey, setGroqKey] = useState(apiKeys.groq);
  const [openaiKey, setOpenaiKey] = useState(apiKeys.openai);
  const [geminiKey, setGeminiKey] = useState(apiKeys.gemini);
  const [puterKey, setPuterKey] = useState(apiKeys.puter || '');
  const [openrouterKey, setOpenrouterKey] = useState(apiKeys.openrouter || '');
  const [msg, setMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveKeys({
      groq: groqKey.trim(),
      openai: openaiKey.trim(),
      gemini: geminiKey.trim(),
      puter: puterKey.trim(),
      openrouter: openrouterKey.trim(),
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
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">OpenRouter API Key (Optional)</label>
            <input
              type="password"
              placeholder="sk-or-..."
              value={openrouterKey}
              onChange={(e) => setOpenrouterKey(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Puter AI Auth Token (Optional)</label>
            <input
              type="password"
              placeholder="Puter Auth Token..."
              value={puterKey}
              onChange={(e) => setPuterKey(e.target.value)}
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
            className="w-full bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs py-2.5 rounded-xl font-bold transition mt-2 shadow-sm"
          >
            Save API Keys
          </button>
        </div>
      </div>
    </div>
  );
};