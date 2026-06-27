import React, { useState } from 'react';
import { useStore } from '../../shared/store.js';
import { Layers, ChevronDown, ChevronRight, X, ExternalLink, RefreshCw } from 'lucide-react';
import { BUILT_IN_RULES } from '../../background/context-engine.js';

export default function ContextView() {
  const { activeTabs, refreshTabs, manualUngroupTab, setToast } = useStore();
  const [collapsedContexts, setCollapsedContexts] = useState({});

  const toggleCollapse = (id) => {
    setCollapsedContexts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Group active tabs by contextId
  const tabsByContext = activeTabs.reduce((acc, tab) => {
    const ctxId = tab.context || 'productivity';
    if (!acc[ctxId]) {
      acc[ctxId] = [];
    }
    acc[ctxId].push(tab);
    return acc;
  }, {});

  const handleActivateTab = (tabId, windowId) => {
    chrome.tabs.update(tabId, { active: true });
    chrome.windows.update(windowId, { focused: true });
  };

  const handleUngroup = async (tabId, tabTitle) => {
    await manualUngroupTab(tabId);
    setToast({ message: `Removed "${tabTitle.slice(0, 15)}..." from group`, type: 'success' });
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-bg-tertiary px-4 py-3 bg-bg-secondary shrink-0">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Tab Groups</h2>
          <p className="text-[10px] text-text-secondary mt-0.5">Browse active tabs grouped by topic</p>
        </div>
        <button
          onClick={refreshTabs}
          className="p-1.5 rounded-lg bg-bg-tertiary hover:bg-bg-elevated border border-bg-elevated text-text-secondary hover:text-text-primary transition-all duration-150"
          title="Refresh Contexts"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Context List scroll container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {Object.keys(tabsByContext).length > 0 ? (
          BUILT_IN_RULES.map((rule) => {
            const ctxTabs = tabsByContext[rule.id] || [];
            if (ctxTabs.length === 0) return null;

            const isCollapsed = collapsedContexts[rule.id];
            const groupColor = rule.color || 'grey';

            return (
              <div 
                key={rule.id}
                className="rounded-2xl bg-bg-secondary/70 border border-bg-tertiary/40 overflow-hidden"
              >
                {/* Accordion Trigger */}
                <button
                  onClick={() => toggleCollapse(rule.id)}
                  className="w-full flex items-center justify-between p-3.5 hover:bg-bg-tertiary/20 transition-all duration-150 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Circle representing the context color */}
                    <div 
                      className="w-4 h-4 rounded-full border shrink-0 flex items-center justify-center text-[10px] font-bold"
                      style={{ 
                        backgroundColor: `var(--context-${rule.id})`,
                        borderColor: `var(--context-${rule.id})`
                      }}
                    />
                    <div className="min-w-0 flex flex-col">
                      <span className="text-xs font-bold text-text-primary">{rule.label}</span>
                      <span className="text-[9px] text-text-tertiary mt-0.5">{ctxTabs.length} active tab{ctxTabs.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4 text-text-secondary" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-text-secondary" />
                  )}
                </button>

                {/* Accordion Content */}
                {!isCollapsed && (
                  <div className="border-t border-bg-tertiary/30 bg-bg-primary/20 px-3 py-2 flex flex-col gap-2">
                    {ctxTabs.map((tab) => (
                      <div
                        key={tab.id}
                        className="group flex items-center justify-between gap-3 p-2 rounded-xl bg-bg-secondary/40 hover:bg-bg-elevated/40 border border-bg-tertiary/10 hover:border-bg-tertiary/40 transition-all duration-150"
                      >
                        {/* Tab title / link */}
                        <div 
                          onClick={() => handleActivateTab(tab.id, tab.windowId)}
                          className="flex-1 flex items-center gap-2 min-w-0 cursor-pointer"
                        >
                          {tab.favicon ? (
                            <img src={tab.favicon} alt="" className="w-3.5 h-3.5 shrink-0 rounded-sm" />
                          ) : (
                            <div className="w-3.5 h-3.5 shrink-0 bg-bg-tertiary rounded-sm border border-bg-elevated" />
                          )}
                          <span className="text-[10.5px] text-text-secondary group-hover:text-text-primary truncate">
                            {tab.title}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Ungroup action (only if grouped in chrome.tabs) */}
                          {tab.groupId > -1 && (
                            <button
                              onClick={() => handleUngroup(tab.id, tab.title)}
                              className="px-2 py-0.5 rounded bg-bg-tertiary hover:bg-bg-elevated border border-bg-elevated text-[9px] font-semibold text-text-secondary hover:text-text-primary opacity-0 group-hover:opacity-100 transition-all duration-150"
                              title="Remove from Chrome Group"
                            >
                              Ungroup
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Layers className="w-10 h-10 text-text-tertiary mb-3 animate-pulse" />
            <span className="text-xs font-semibold text-text-secondary">No tabs grouped</span>
            <span className="text-[10px] text-text-tertiary mt-1 max-w-[200px] leading-relaxed">
              Open tabs in other contexts to see them automatically categorized here.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
