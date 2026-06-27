import React from 'react';
import { useStore } from '../../shared/store.js';
import { BarChart3, HelpCircle, Activity, Heart, ShieldAlert, Cpu } from 'lucide-react';
import { BUILT_IN_RULES } from '../../background/context-engine.js';

export default function AnalyticsView() {
  const { activeTabs, duplicates, inactiveTabs, workspaces } = useStore();

  const totalTabs = activeTabs.length;
  const duplicateTabsCount = duplicates.reduce((acc, curr) => acc + curr.items.length, 0);
  
  // Calculate suspended tabs count
  const suspendedCount = activeTabs.filter(t => t.discarded).length;
  
  // Estimate RAM saved (typically 100MB per suspended tab)
  const ramSavedMb = (suspendedCount + inactiveTabs.length) * 100;

  // Calculate tabs by context distribution
  const contextCounts = activeTabs.reduce((acc, tab) => {
    const ctxId = tab.context || 'productivity';
    acc[ctxId] = (acc[ctxId] || 0) + 1;
    return acc;
  }, {});

  const workspacesCount = Object.keys(workspaces).length;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-bg-tertiary px-4 py-3 bg-bg-secondary shrink-0">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Analytics</h2>
          <p className="text-[10px] text-text-secondary mt-0.5">Productivity and browser resource metrics</p>
        </div>
        <BarChart3 className="w-4 h-4 text-text-secondary" />
      </div>

      {/* Stats scroll container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        
        {/* Memory Optimization Card */}
        <div className="rounded-2xl p-4 bg-gradient-to-br from-primary/10 to-violet-500/10 border border-primary/20 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shrink-0">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex-grow min-w-0">
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wide">RAM Optimization</h4>
            <span className="text-lg font-black text-white mt-1 block">
              {ramSavedMb > 0 ? `${ramSavedMb} MB` : '0 MB'} Saved
            </span>
            <p className="text-[9.5px] text-text-secondary mt-0.5 leading-relaxed">
              Based on suspended tabs and idle tab recommendations.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="rounded-xl bg-bg-secondary/60 border border-bg-tertiary/40 p-3 flex flex-col">
            <span className="text-[9px] font-bold text-text-tertiary uppercase tracking-wider">Active Workspaces</span>
            <span className="text-lg font-extrabold text-text-primary mt-1">{workspacesCount}</span>
          </div>
          <div className="rounded-xl bg-bg-secondary/60 border border-bg-tertiary/40 p-3 flex flex-col">
            <span className="text-[9px] font-bold text-text-tertiary uppercase tracking-wider">Tabs Suspended</span>
            <span className="text-lg font-extrabold text-text-primary mt-1">{suspendedCount}</span>
          </div>
        </div>

        {/* Context Distribution Bar List */}
        <div className="rounded-2xl bg-bg-secondary/40 border border-bg-tertiary/40 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-bg-tertiary pb-2 shrink-0">
            <span className="text-xs font-bold text-text-primary">Context Breakdown</span>
            <Activity className="w-3.5 h-3.5 text-text-tertiary" />
          </div>

          <div className="flex flex-col gap-3">
            {totalTabs > 0 ? (
              BUILT_IN_RULES.map((rule) => {
                const count = contextCounts[rule.id] || 0;
                if (count === 0) return null;
                const percentage = Math.round((count / totalTabs) * 100);

                return (
                  <div key={rule.id} className="flex flex-col gap-1.5 shrink-0">
                    {/* Header info */}
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-semibold text-text-secondary flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: `var(--context-${rule.id})` }} />
                        <span>{rule.label}</span>
                      </span>
                      <span className="text-text-tertiary font-bold">{count} ({percentage}%)</span>
                    </div>
                    {/* Progress Bar Container */}
                    <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: `var(--context-${rule.id})`
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6 text-[10.5px] text-text-tertiary leading-relaxed">
                Open browser tabs to view context distributions.
              </div>
            )}
          </div>
        </div>

        {/* Health Check */}
        <div className="rounded-2xl bg-bg-secondary/40 border border-bg-tertiary/40 p-4 flex items-start gap-3 shrink-0">
          <Heart className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-emerald-400">Workspace Health: Excellent</h4>
            <p className="text-[10px] text-text-secondary mt-1 leading-relaxed">
              {duplicateTabsCount > 0 
                ? `You have ${duplicateTabsCount} duplicate tabs. Clean them up on the Dashboard to optimize performance.`
                : 'Excellent! No duplicate tabs cluttering your workspace.'
              }
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
