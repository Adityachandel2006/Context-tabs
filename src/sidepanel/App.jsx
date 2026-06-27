import React, { useState, useEffect } from 'react';
import { useStore } from '../shared/store.js';
import NavigationRail from './components/NavigationRail.jsx';
import DashboardView from './views/DashboardView.jsx';
import WorkspaceView from './views/WorkspaceView.jsx';
import ContextView from './views/ContextView.jsx';
import AnalyticsView from './views/AnalyticsView.jsx';
import SettingsView from './views/SettingsView.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const { 
    workspaces, 
    activeWorkspaceId, 
    loading, 
    toast, 
    hydrate, 
    setToast 
  } = useStore();

  // Hydrate store state on load
  useEffect(() => {
    hydrate();
  }, []);

  const activeWorkspace = workspaces[activeWorkspaceId];

  // Resolve current view component
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'workspaces':
        return <WorkspaceView />;
      case 'contexts':
        return <ContextView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-bg-primary text-text-primary font-sans overflow-hidden select-none">
      {/* Navigation rail */}
      <NavigationRail 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        activeWorkspace={activeWorkspace} 
      />

      {/* Main viewport */}
      <main className="flex-1 min-w-0 h-full flex flex-col relative bg-bg-secondary/25">
        {renderView()}

        {/* Global loading state overlay */}
        {loading && (
          <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-violet-400 flex items-center justify-center shadow-lg shadow-primary/20 animate-spin">
                <span className="text-white text-base font-bold select-none">CF</span>
              </div>
              <span className="text-xs font-semibold text-text-secondary">Syncing workspace...</span>
            </div>
          </div>
        )}

        {/* Global Toast Message Notification */}
        <Toast 
          toast={toast} 
          onClose={() => useStore.setState({ toast: null })} 
        />
      </main>
    </div>
  );
}
