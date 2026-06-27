import React, { useState } from 'react';
import { useStore } from '../../shared/store.js';
import { Plus, FolderOpen, Save, Trash2, Calendar, Layout, FolderClosed, ExternalLink, Command } from 'lucide-react';
import WorkspaceModal from '../components/WorkspaceModal.jsx';

export default function WorkspaceView() {
  const {
    workspaces,
    activeWorkspaceId,
    createWorkspace,
    deleteWorkspace,
    saveWorkspace,
    switchWorkspace,
    restoreWorkspace
  } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreate = async (name, icon, color) => {
    await createWorkspace(name, icon, color);
  };

  const wsList = Object.values(workspaces);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-bg-tertiary px-4 py-3 bg-bg-secondary shrink-0">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Workspaces</h2>
          <p className="text-[10px] text-text-secondary mt-0.5">Manage and switch your project contexts</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-[11px] font-bold shadow-lg shadow-primary/20 transition-all duration-150"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
      </div>

      {/* Main Workspace List */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {wsList.length > 0 ? (
          wsList.map((ws) => {
            const isActive = activeWorkspaceId === ws.id;
            const tabCount = ws.tabs?.length || 0;

            return (
              <div
                key={ws.id}
                className={`flex flex-col gap-3 p-3.5 rounded-2xl bg-bg-secondary/70 border transition-all duration-200 ${
                  isActive
                    ? 'border-primary/50 shadow-lg shadow-primary/5 ring-1 ring-primary/20'
                    : 'border-bg-tertiary/40 hover:border-bg-tertiary/80'
                }`}
              >
                {/* Info row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 shadow-inner"
                      style={{ 
                        backgroundColor: ws.color + '15',
                        borderColor: ws.color + '30',
                        borderWidth: '1px'
                      }}
                    >
                      {ws.icon || '💼'}
                    </div>
                    <div className="min-w-0 flex flex-col">
                      <span className="text-xs font-bold text-text-primary truncate">{ws.name}</span>
                      <span className="text-[10px] text-text-tertiary mt-0.5 flex items-center gap-1">
                        <FolderOpen className="w-3 h-3 text-text-tertiary" />
                        <span>{tabCount} saved tab{tabCount !== 1 ? 's' : ''}</span>
                      </span>
                    </div>
                  </div>

                  {/* Active Indicator */}
                  {isActive && (
                    <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md select-none shrink-0 uppercase tracking-wide">
                      Active
                    </span>
                  )}
                </div>

                {/* Date created & Actions */}
                <div className="flex items-center justify-between border-t border-bg-tertiary/40 pt-3 mt-1.5 shrink-0">
                  <div className="text-[9px] text-text-tertiary flex items-center gap-1 select-none">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(ws.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-2">
                    {/* Delete */}
                    <button
                      onClick={() => deleteWorkspace(ws.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/10 text-text-secondary hover:text-rose-400 border border-transparent hover:border-rose-500/20 transition-all duration-150"
                      title="Delete Workspace"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Open in new window */}
                    <button
                      onClick={() => restoreWorkspace(ws.id)}
                      className="p-1.5 rounded-lg hover:bg-bg-tertiary text-text-secondary hover:text-text-primary border border-transparent hover:border-bg-elevated transition-all duration-150"
                      title="Open in New Window"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                    {/* Save Current Session */}
                    <button
                      onClick={() => saveWorkspace(ws.id)}
                      className="p-1.5 rounded-lg hover:bg-bg-tertiary text-text-secondary hover:text-text-primary border border-transparent hover:border-bg-elevated transition-all duration-150"
                      title="Save Current Window Tabs here"
                    >
                      <Save className="w-3.5 h-3.5" />
                    </button>

                    {/* Switch / Activate */}
                    {!isActive && (
                      <button
                        onClick={() => switchWorkspace(ws.id)}
                        className="px-3 py-1.5 rounded-lg bg-bg-tertiary hover:bg-primary text-text-primary hover:text-white text-[10px] font-bold border border-bg-elevated hover:border-primary shadow-sm hover:shadow-primary/25 transition-all duration-200"
                      >
                        Switch
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FolderClosed className="w-10 h-10 text-text-tertiary mb-3 animate-pulse" />
            <span className="text-xs font-semibold text-text-secondary">No workspaces created</span>
            <span className="text-[10px] text-text-tertiary mt-1 max-w-[200px] leading-relaxed">
              Create a workspace to save and organize your project tabs.
            </span>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-4 px-3 py-1.5 rounded-lg bg-bg-tertiary hover:bg-bg-elevated border border-bg-elevated text-text-primary text-[10px] font-bold transition-all duration-150"
            >
              Add First Workspace
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      <WorkspaceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
