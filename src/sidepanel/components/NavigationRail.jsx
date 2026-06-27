import React from 'react';
import { LayoutDashboard, FolderKanban, Layers, Settings, Compass } from 'lucide-react';

export default function NavigationRail({ currentView, onViewChange, activeWorkspace }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workspaces', label: 'Workspaces', icon: FolderKanban },
    { id: 'contexts', label: 'Tab Groups', icon: Layers },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="w-14 h-full bg-bg-secondary border-r border-bg-tertiary flex flex-col items-center justify-between py-4 select-none shrink-0 z-10 shadow-md">
      
      {/* Brand logo */}
      <div className="flex flex-col items-center gap-4 w-full">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-violet-400 flex items-center justify-center shadow-lg shadow-primary/20">
          <span className="text-white text-base font-bold select-none">CF</span>
        </div>
        <div className="w-8 border-t border-bg-elevated" />
      </div>

      {/* Nav List */}
      <nav className="flex flex-col gap-3.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              title={item.label}
              className={`group relative p-2.5 rounded-xl transition-all duration-200 hover:scale-105 ${
                isActive 
                  ? 'bg-primary/20 text-primary border border-primary/30' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary border border-transparent'
              }`}
            >
              <Icon className="w-5 h-5 transition-transform duration-200 group-hover:rotate-3" />
              {/* Tooltip */}
              <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 transition-all duration-150 origin-left px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-bg-tertiary text-xs font-semibold text-text-primary whitespace-nowrap shadow-lg shadow-black/40 pointer-events-none">
                {item.label}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Active Workspace Info indicator */}
      <div className="flex flex-col items-center gap-3 w-full">
        {activeWorkspace ? (
          <div 
            title={`Active: ${activeWorkspace.name}`}
            className="group relative w-10 h-10 rounded-xl flex items-center justify-center border text-lg cursor-pointer hover:scale-105 transition-all duration-200"
            style={{ 
              backgroundColor: activeWorkspace.color + '15',
              borderColor: activeWorkspace.color + '40'
            }}
          >
            <span style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>
              {activeWorkspace.icon || '💼'}
            </span>
            {/* Tooltip */}
            <div className="absolute left-16 bottom-0 scale-0 group-hover:scale-100 transition-all duration-150 origin-left px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-bg-tertiary text-xs font-semibold text-text-primary whitespace-nowrap shadow-lg shadow-black/40 pointer-events-none flex flex-col">
              <span className="text-[10px] text-text-tertiary uppercase tracking-wider">Active Workspace</span>
              <span>{activeWorkspace.name}</span>
            </div>
          </div>
        ) : (
          <div 
            title="No active workspace"
            className="w-10 h-10 rounded-xl bg-bg-tertiary border border-bg-elevated flex items-center justify-center text-text-tertiary"
          >
            <Compass className="w-5 h-5 animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}
