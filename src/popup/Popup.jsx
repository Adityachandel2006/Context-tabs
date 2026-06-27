import React, { useEffect } from 'react';
import { useStore } from '../shared/store.js';
import { Sidebar, Save, ChevronRight, FolderClosed, RefreshCw, Layers } from 'lucide-react';
import Toast from '../sidepanel/components/Toast.jsx';

export default function Popup() {
  const {
    workspaces,
    activeWorkspaceId,
    loading,
    toast,
    hydrate,
    saveWorkspace,
    switchWorkspace,
    setToast
  } = useStore();

  useEffect(() => {
    hydrate();
  }, []);

  const handleOpenSidePanel = async () => {
    try {
      const [window] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (window) {
        // Open side panel programmatically in MV3
        await chrome.sidePanel.open({ windowId: window.windowId });
        // Close popup
        window.close();
      }
    } catch (e) {
      console.error('Error opening side panel:', e);
      // Fallback message
      setToast({ message: 'Click the puzzle icon to open Side Panel', type: 'error' });
    }
  };

  const handleSaveSession = async () => {
    if (activeWorkspaceId) {
      await saveWorkspace(activeWorkspaceId);
    }
  };

  const handleSwitch = async (id) => {
    await switchWorkspace(id);
  };

  const activeWorkspace = workspaces[activeWorkspaceId];
  const otherWorkspaces = Object.values(workspaces).filter(ws => ws.id !== activeWorkspaceId);

  return (
    <div className="w-[360px] bg-bg-primary text-text-primary p-4 flex flex-col gap-4 font-sans select-none animate-fade-in relative min-h-[300px]">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-bg-tertiary pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-violet-400 flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="text-white text-xs font-bold select-none">CF</span>
          </div>
          <span className="text-xs font-bold tracking-tight text-text-primary">ContextFlow</span>
        </div>
        
        {/* Open Sidebar Button */}
        <button
          onClick={handleOpenSidePanel}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-tertiary hover:bg-bg-elevated border border-bg-elevated text-[10px] font-bold text-text-secondary hover:text-text-primary transition-all duration-150"
        >
          <Sidebar className="w-3.5 h-3.5" />
          <span>Open Panel</span>
        </button>
      </div>

      {/* Active Workspace session details */}
      <div className="shrink-0">
        {activeWorkspace ? (
          <div className="rounded-2xl bg-bg-secondary border border-bg-tertiary/60 p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                  style={{ 
                    backgroundColor: activeWorkspace.color + '15',
                    borderColor: activeWorkspace.color + '30',
                    borderWidth: '1px'
                  }}
                >
                  {activeWorkspace.icon || '💼'}
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-tertiary uppercase font-bold tracking-wider">Active Workspace</span>
                  <span className="text-xs font-bold text-text-primary mt-0.5">{activeWorkspace.name}</span>
                </div>
              </div>

              <span className="text-[9.5px] font-bold text-text-tertiary">
                {activeWorkspace.tabs?.length || 0} Tabs
              </span>
            </div>

            {/* Quick Session Save Button */}
            <button
              onClick={handleSaveSession}
              className="w-full py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-[10.5px] font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/15 transition-all duration-150"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Current Session</span>
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-bg-secondary border border-bg-tertiary p-4 text-center flex flex-col items-center">
            <FolderClosed className="w-8 h-8 text-text-tertiary mb-2" />
            <span className="text-xs font-semibold text-text-secondary">No Active Workspace</span>
            <span className="text-[10px] text-text-tertiary mt-1">Create a workspace in the sidebar dashboard to get started.</span>
          </div>
        )}
      </div>

      {/* Quick Switch Workspaces list */}
      <div className="flex-1 flex flex-col gap-2 min-h-[140px] overflow-y-auto">
        <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider px-1 shrink-0">
          Switch Workspace
        </span>

        <div className="flex flex-col gap-2 pr-0.5 max-h-[180px] overflow-y-auto">
          {otherWorkspaces.length > 0 ? (
            otherWorkspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => handleSwitch(ws.id)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-bg-secondary/40 hover:bg-bg-elevated/40 border border-bg-tertiary/20 hover:border-bg-tertiary transition-all duration-150 text-left group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="text-base shrink-0">{ws.icon || '💼'}</div>
                  <div className="min-w-0 flex flex-col">
                    <span className="text-[11px] font-bold text-text-secondary group-hover:text-text-primary truncate">
                      {ws.name}
                    </span>
                    <span className="text-[9px] text-text-tertiary mt-0.5">
                      {ws.tabs?.length || 0} saved tabs
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-text-primary transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            ))
          ) : (
            <div className="text-center py-6 text-[10.5px] text-text-tertiary leading-relaxed">
              No other workspaces to switch to.
            </div>
          )}
        </div>
      </div>

      {/* Overlay spinner */}
      {loading && (
        <div className="absolute inset-0 z-45 bg-black/60 backdrop-blur-xs flex items-center justify-center rounded-2xl">
          <RefreshCw className="w-6 h-6 text-primary animate-spin" />
        </div>
      )}

      {/* Toast */}
      <Toast 
        toast={toast} 
        onClose={() => useStore.setState({ toast: null })} 
      />

    </div>
  );
}
