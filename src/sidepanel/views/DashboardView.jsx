import React, { useState, useEffect } from 'react';
import { useStore } from '../../shared/store.js';
import { RefreshCw, Search, X, ShieldAlert, Cpu, Check, Layers, AlertTriangle } from 'lucide-react';

export default function DashboardView() {
  const {
    activeTabs,
    duplicates,
    inactiveTabs,
    workspaces,
    activeWorkspaceId,
    settings,
    refreshTabs,
    closeDuplicates,
    suspendTabs,
    setToast
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const activeWorkspace = workspaces[activeWorkspaceId];

  // Refresh tab list on load and periodically
  useEffect(() => {
    refreshTabs();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshTabs();
    setRefreshing(false);
    setToast({ message: 'Tab list refreshed', type: 'success' });
  };

  const handleCleanDuplicates = async () => {
    // Collect all duplicate tab IDs
    const duplicateIds = duplicates.reduce((acc, curr) => {
      return acc.concat(curr.items.map(item => item.id));
    }, []);
    
    if (duplicateIds.length > 0) {
      await closeDuplicates(duplicateIds);
    }
  };

  const handleSuspendInactive = async () => {
    const inactiveIds = inactiveTabs.map(t => t.id);
    if (inactiveIds.length > 0) {
      await suspendTabs(inactiveIds);
    }
  };

  const handleActivateTab = (tabId, windowId) => {
    chrome.tabs.update(tabId, { active: true });
    chrome.windows.update(windowId, { focused: true });
  };

  const handleCloseTab = async (tabId) => {
    try {
      await chrome.tabs.remove(tabId);
      await refreshTabs();
      setToast({ message: 'Tab closed', type: 'success' });
    } catch (err) {
      console.error(err);
    }
  };

  // Filter tabs by search query
  const filteredTabs = activeTabs.filter(tab => {
    const query = searchQuery.toLowerCase();
    return (
      (tab.title && tab.title.toLowerCase().includes(query)) ||
      (tab.url && tab.url.toLowerCase().includes(query)) ||
      (tab.contextLabel && tab.contextLabel.toLowerCase().includes(query))
    );
  });

  // Calculate stats
  const totalTabsCount = activeTabs.length;
  const duplicateTabsCount = duplicates.reduce((acc, curr) => acc + curr.items.length, 0);
  const inactiveTabsCount = inactiveTabs.length;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden animate-fade-in">
      {/* View Header */}
      <div className="flex items-center justify-between border-b border-bg-tertiary px-4 py-3 bg-bg-secondary shrink-0">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Dashboard</h2>
          <p className="text-[10px] text-text-secondary mt-0.5">
            {activeWorkspace ? (
              <span className="flex items-center gap-1">
                <span>Active workspace:</span>
                <span className="font-semibold" style={{ color: activeWorkspace.color }}>
                  {activeWorkspace.icon} {activeWorkspace.name}
                </span>
              </span>
            ) : (
              'No active workspace session'
            )}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className={`p-1.5 rounded-lg bg-bg-tertiary hover:bg-bg-elevated border border-bg-elevated text-text-secondary hover:text-text-primary transition-all duration-200 ${
            refreshing ? 'animate-spin' : ''
          }`}
          title="Refresh Tabs"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Area (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
        
        {/* Recommendation Cards */}
        {duplicateTabsCount > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1 flex flex-col gap-1">
              <h4 className="text-xs font-bold text-amber-300">Duplicates Detected</h4>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                We found <span className="font-semibold text-text-primary">{duplicateTabsCount} duplicate tabs</span>. Close them in one click to clean up your workspace.
              </p>
              <button
                onClick={handleCleanDuplicates}
                className="mt-1.5 self-start px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-bg-primary text-[10px] font-bold transition-colors duration-150"
              >
                Clean Duplicate Tabs
              </button>
            </div>
          </div>
        )}

        {inactiveTabsCount > 0 && (
          <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-3 flex items-start gap-3">
            <Cpu className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="flex-1 flex flex-col gap-1">
              <h4 className="text-xs font-bold text-indigo-300">Unused Memory Alert</h4>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                You have <span className="font-semibold text-text-primary">{inactiveTabsCount} inactive tabs</span> (idle for {settings.inactiveThresholdMin}m+). Suspend them to free RAM.
              </p>
              <button
                onClick={handleSuspendInactive}
                className="mt-1.5 self-start px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-[10px] font-bold shadow-md shadow-primary/25 transition-colors duration-150"
              >
                Suspend Idle Tabs
              </button>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-bg-secondary border border-bg-tertiary p-2.5 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Total Tabs</span>
            <span className="text-xl font-extrabold text-text-primary mt-1">{totalTabsCount}</span>
          </div>
          <div className="rounded-xl bg-bg-secondary border border-bg-tertiary p-2.5 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Duplicates</span>
            <span className="text-xl font-extrabold text-text-primary mt-1">{duplicateTabsCount}</span>
          </div>
          <div className="rounded-xl bg-bg-secondary border border-bg-tertiary p-2.5 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Idle Tabs</span>
            <span className="text-xl font-extrabold text-text-primary mt-1">{inactiveTabsCount}</span>
          </div>
        </div>

        {/* Tabs List Section */}
        <div className="flex-1 flex flex-col gap-3 min-h-[300px]">
          {/* Search bar */}
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              type="text"
              placeholder="Search open tabs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-bg-secondary border border-bg-tertiary text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all duration-150"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Active Tabs scrollbox */}
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[380px] pr-0.5">
            {filteredTabs.length > 0 ? (
              filteredTabs.map(tab => (
                <div
                  key={tab.id}
                  className={`group relative flex items-center justify-between gap-3 p-2.5 rounded-xl bg-bg-secondary/60 hover:bg-bg-elevated/40 border border-bg-tertiary/40 hover:border-bg-tertiary transition-all duration-150 ${
                    tab.active ? 'ring-1 ring-primary/45 bg-primary/5' : ''
                  }`}
                >
                  {/* Tab Icon and text */}
                  <div 
                    onClick={() => handleActivateTab(tab.id, tab.windowId)}
                    className="flex-1 flex items-center gap-2.5 min-w-0 cursor-pointer"
                  >
                    {tab.favicon ? (
                      <img 
                        src={tab.favicon} 
                        alt="" 
                        className="w-4 h-4 shrink-0 rounded-md"
                        onError={(e) => { e.target.src = ''; e.target.className = 'hidden'; }}
                      />
                    ) : null}
                    <div className="flex-grow min-w-0 flex flex-col">
                      <span className={`text-[11px] font-medium truncate leading-tight ${
                        tab.active ? 'text-text-primary font-semibold' : 'text-text-secondary group-hover:text-text-primary'
                      }`}>
                        {tab.title || 'New Tab'}
                      </span>
                      <span className="text-[9px] text-text-tertiary truncate mt-0.5">
                        {tab.url ? new URL(tab.url).hostname : ''}
                      </span>
                    </div>
                  </div>

                  {/* Actions & Badge */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Discarded/Suspended label */}
                    {tab.discarded && (
                      <span className="text-[9px] font-semibold text-primary px-1.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 shrink-0 select-none">
                        Suspended
                      </span>
                    )}
                    
                    {/* Context Badge */}
                    {tab.contextLabel && tab.context !== 'productivity' && (
                      <span 
                        className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 select-none"
                        style={{ 
                          color: `var(--context-${tab.context})`, 
                          borderColor: `rgba(var(--color-context-${tab.context}-rgb), 0.3)`,
                          backgroundColor: `rgba(var(--color-context-${tab.context}-rgb), 0.05)`
                        }}
                      >
                        {tab.contextLabel}
                      </span>
                    )}

                    {/* Close Action */}
                    <button
                      onClick={() => handleCloseTab(tab.id)}
                      className="p-1 rounded-md hover:bg-bg-tertiary text-text-tertiary hover:text-rose-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-150"
                      title="Close Tab"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <AlertTriangle className="w-8 h-8 text-text-tertiary mb-2 animate-bounce" />
                <span className="text-xs font-semibold text-text-secondary">No tabs found</span>
                <span className="text-[10px] text-text-tertiary mt-1">Try reloading or change your search filter</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
