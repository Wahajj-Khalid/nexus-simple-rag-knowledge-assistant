import React, { useState, useEffect, useRef } from 'react';
import { NexusLogo } from './NexusLogo';
import { Conversation } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  conversations: Conversation[];
  activeConvId: string | null;
  onSelectConv: (convId: string) => void;
  onNewChat: () => void;
  activeView: 'chat' | 'knowledge' | 'analytics' | 'doc-inspector' | 'query-detail';
  onChangeView: (view: 'chat' | 'knowledge' | 'analytics') => void;
  onOpenProfile: () => void;
  onOpenApiKeys: () => void;
  onSignOut: () => void;
  onRenameConv: (convId: string, newTitle: string) => void;
  onDeleteConv: (convId: string) => void;
  username: string;
  isIdle: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggle,
  conversations,
  activeConvId,
  onSelectConv,
  onNewChat,
  activeView,
  onChangeView,
  onOpenProfile,
  onOpenApiKeys,
  onSignOut,
  onRenameConv,
  onDeleteConv,
  username,
  isIdle,
  theme,
  onToggleTheme,
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [menuOpenConvId, setMenuOpenConvId] = useState<string | null>(null);

  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (showProfileMenu || menuOpenConvId) {
        setShowProfileMenu(false);
        setMenuOpenConvId(null);
      }
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [showProfileMenu, menuOpenConvId]);

  const handleStartRename = (convId: string, currentTitle: string) => {
    setEditingConvId(convId);
    setEditingTitle(currentTitle);
    setMenuOpenConvId(null);
  };

  const handleSaveRename = (convId: string) => {
    if (editingTitle.trim()) {
      onRenameConv(convId, editingTitle.trim());
    }
    setEditingConvId(null);
  };

  const handleKeyDownRename = (e: React.KeyboardEvent, convId: string) => {
    if (e.key === 'Enter') {
      handleSaveRename(convId);
    } else if (e.key === 'Escape') {
      setEditingConvId(null);
    }
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
          onClick={onToggle}
        />
      )}

      <aside ref={sidebarRef} className={`
        fixed md:static top-0 left-0 h-full w-[260px] 
        bg-[#f1f5f9] dark:bg-[#181920] border-r border-slate-300 dark:border-[#232530]
        p-4 flex flex-col z-50 transition-all duration-300 overflow-hidden
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:w-[260px]'}
        ${!isOpen ? 'md:-ml-[260px]' : ''}
      `}>
        {/* Sticky Header */}
        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <NexusLogo className="w-9 h-5" />
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-wide">Nexus</h1>
          </div>
          <button 
            type="button" 
            onClick={onToggle}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-lg px-2"
            title="Collapse Sidebar"
          >
            «
          </button>
        </div>

        {/* Sticky Workspace Navigation Buttons */}
        <div className="flex-shrink-0 space-y-2 mb-5">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">Workspace</span>
          <button 
            type="button"
            onClick={() => { onNewChat(); onChangeView('chat'); }}
            className={`w-full text-sm py-2 px-3 rounded-xl text-left font-medium transition ${
              activeView === 'chat' && !activeConvId
                ? 'bg-white dark:bg-[#282a38] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 shadow-sm font-semibold'
                : 'bg-[#f8fafc] dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-[#282a38]'
            }`}
          >
            + New Chat
          </button>

          <button 
            type="button"
            onClick={() => onChangeView('knowledge')}
            className={`w-full text-sm py-2 px-3 rounded-xl text-left font-medium transition ${
              activeView === 'knowledge' || activeView === 'doc-inspector'
                ? 'bg-white dark:bg-[#282a38] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 shadow-sm font-semibold'
                : 'bg-[#f8fafc] dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-[#282a38]'
            }`}
          >
            Knowledge Sources
          </button>

          <button 
            type="button"
            onClick={() => onChangeView('analytics')}
            className={`w-full text-sm py-2 px-3 rounded-xl text-left font-medium transition ${
              activeView === 'analytics' || activeView === 'query-detail'
                ? 'bg-white dark:bg-[#282a38] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 shadow-sm font-semibold'
                : 'bg-[#f8fafc] dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-[#282a38]'
            }`}
          >
            Analytics
          </button>
        </div>

        {/* Sticky Recent Chats Heading */}
        <div className="flex-shrink-0 mb-1">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">Recent Chats</span>
        </div>

        {/* ONLY SCROLLABLE AREA: List of Recent Chats */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1 pr-1">
          {conversations.length === 0 ? (
            <div className="text-xs text-slate-500 py-2">No conversations yet</div>
          ) : (
            conversations.map((c) => (
              <div key={c.conv_id} className="relative group">
                {editingConvId === c.conv_id ? (
                  <input
                    type="text"
                    autoFocus
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onBlur={() => handleSaveRename(c.conv_id)}
                    onKeyDown={(e) => handleKeyDownRename(e, c.conv_id)}
                    className="w-full bg-white dark:bg-[#121318] border border-indigo-500 text-slate-900 dark:text-white text-xs py-1.5 px-2 rounded-lg outline-none font-medium"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => { onSelectConv(c.conv_id); onChangeView('chat'); }}
                    className={`w-full text-left py-2 pl-3 pr-8 rounded-xl text-xs truncate transition ${
                      activeConvId === c.conv_id && activeView === 'chat'
                        ? 'bg-white dark:bg-[#282a38] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 shadow-sm font-semibold' 
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#20222c]'
                    }`}
                  >
                    {c.title}
                  </button>
                )}

                {editingConvId !== c.conv_id && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpenConvId(menuOpenConvId === c.conv_id ? null : c.conv_id);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold px-1"
                    title="Options"
                  >
                    ⋮
                  </button>
                )}

                {menuOpenConvId === c.conv_id && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-full mt-1 w-28 bg-white dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] rounded-xl p-1 shadow-2xl z-50 space-y-1"
                  >
                    <button
                      type="button"
                      onClick={() => handleStartRename(c.conv_id, c.title)}
                      className="w-full text-left text-xs px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#282a38] text-slate-800 dark:text-slate-200"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpenConvId(null);
                        onDeleteConv(c.conv_id);
                      }}
                      className="w-full text-left text-xs px-2 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Sticky Bottom User Profile Section */}
        <div className="pt-3 border-t border-slate-300 dark:border-[#232530] mt-auto flex-shrink-0 relative">
          {showProfileMenu && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] rounded-2xl p-2 shadow-2xl space-y-1 z-50"
            >
              <div className="text-xs text-slate-600 dark:text-slate-400 px-2 py-1 border-b border-slate-200 dark:border-[#2a2c3a] font-semibold truncate">
                {username}
              </div>
              <button 
                type="button" 
                onClick={() => { setShowProfileMenu(false); onOpenProfile(); }}
                className="w-full text-left text-xs py-1.5 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#282a38] text-slate-800 dark:text-slate-200"
              >
                Profile Settings
              </button>
              <button 
                type="button" 
                onClick={() => { setShowProfileMenu(false); onOpenApiKeys(); }}
                className="w-full text-left text-xs py-1.5 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#282a38] text-slate-800 dark:text-slate-200"
              >
                API Keys
              </button>
              <button 
                type="button" 
                onClick={() => { setShowProfileMenu(false); onToggleTheme(); }}
                className="w-full text-left text-xs py-1.5 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#282a38] text-slate-800 dark:text-slate-200"
              >
                Theme: {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button 
                type="button" 
                onClick={() => { setShowProfileMenu(false); onSignOut(); }}
                className="w-full text-left text-xs py-1.5 px-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 font-medium"
              >
                Sign Out
              </button>
            </div>
          )}

          {/* User Profile Button with Idle Indicator (Green = Active, Amber = Idle) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowProfileMenu(!showProfileMenu);
            }}
            className="w-full bg-white dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] py-2.5 px-3 rounded-xl flex items-center justify-between text-xs font-medium text-slate-900 dark:text-white shadow-sm"
          >
            <div className="flex items-center gap-2 truncate">
              <span className={`w-2.5 h-2.5 rounded-full transition-colors duration-500 ${isIdle ? 'bg-amber-500' : 'bg-emerald-500'}`} title={isIdle ? 'Status: Idle (>60s)' : 'Status: Active'}></span>
              <span className="truncate font-semibold">{username}</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
};