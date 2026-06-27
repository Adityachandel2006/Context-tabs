import { create } from 'zustand';

export const useStore = create((set, get) => ({
  workspaces: {},
  activeWorkspaceId: null,
  activeTabs: [],
  duplicates: [],
  inactiveTabs: [],
  settings: {
    autoGroup: true,
    aiEnabled: false,
    geminiApiKey: '',
    inactiveThresholdMin: 30,
    duplicateDetection: true,
    theme: 'dark'
  },
  loading: false,
  toast: null,

  // Common actions
  setToast: (toast) => {
    set({ toast });
    if (toast) {
      setTimeout(() => {
        if (get().toast === toast) {
          set({ toast: null });
        }
      }, 3000);
    }
  },

  // Hydrate all data
  hydrate: async () => {
    set({ loading: true });
    try {
      const workspaces = await chrome.runtime.sendMessage({ type: 'GET_WORKSPACES' });
      const activeTabs = await chrome.runtime.sendMessage({ type: 'GET_ACTIVE_TABS' });
      const duplicates = await chrome.runtime.sendMessage({ type: 'DETECT_DUPLICATES' });
      const inactiveTabs = await chrome.runtime.sendMessage({ type: 'GET_INACTIVE_TABS' });
      const settings = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      
      // Get activeWorkspaceId from storage
      const data = await chrome.storage.local.get('activeWorkspaceId');

      set({
        workspaces: workspaces || {},
        activeWorkspaceId: data.activeWorkspaceId || null,
        activeTabs: activeTabs || [],
        duplicates: duplicates || [],
        inactiveTabs: inactiveTabs || [],
        settings: settings || get().settings,
        loading: false
      });
    } catch (error) {
      console.error('Error hydrating store:', error);
      set({ loading: false });
    }
  },

  // Refresh tab list, duplicates and inactive tabs
  refreshTabs: async () => {
    try {
      const activeTabs = await chrome.runtime.sendMessage({ type: 'GET_ACTIVE_TABS' });
      const duplicates = await chrome.runtime.sendMessage({ type: 'DETECT_DUPLICATES' });
      const inactiveTabs = await chrome.runtime.sendMessage({ type: 'GET_INACTIVE_TABS' });
      
      set({
        activeTabs: activeTabs || [],
        duplicates: duplicates || [],
        inactiveTabs: inactiveTabs || []
      });
    } catch (err) {
      console.error('Error refreshing tabs:', err);
    }
  },

  // Workspace actions
  createWorkspace: async (name, icon, color) => {
    try {
      const newWS = await chrome.runtime.sendMessage({
        type: 'CREATE_WORKSPACE',
        payload: { name, icon, color }
      });
      if (newWS.error) throw new Error(newWS.error);
      
      set(state => ({
        workspaces: { ...state.workspaces, [newWS.id]: newWS }
      }));
      get().setToast({ message: `Workspace "${name}" created!`, type: 'success' });
    } catch (error) {
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  deleteWorkspace: async (id) => {
    const wsName = get().workspaces[id]?.name || 'Workspace';
    try {
      const result = await chrome.runtime.sendMessage({
        type: 'DELETE_WORKSPACE',
        payload: { id }
      });
      if (result.error) throw new Error(result.error);

      set({
        workspaces: result.workspaces,
        activeWorkspaceId: result.activeWorkspaceId
      });
      get().setToast({ message: `Deleted "${wsName}"`, type: 'success' });
    } catch (error) {
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  saveWorkspace: async (id) => {
    const wsName = get().workspaces[id]?.name || 'Workspace';
    try {
      set({ loading: true });
      const updated = await chrome.runtime.sendMessage({
        type: 'SAVE_WORKSPACE',
        payload: { id }
      });
      if (updated.error) throw new Error(updated.error);

      set(state => ({
        workspaces: { ...state.workspaces, [id]: updated },
        loading: false
      }));
      get().setToast({ message: `Saved tabs to "${wsName}"`, type: 'success' });
    } catch (error) {
      set({ loading: false });
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  switchWorkspace: async (id) => {
    const wsName = get().workspaces[id]?.name || 'Workspace';
    try {
      set({ loading: true });
      const updated = await chrome.runtime.sendMessage({
        type: 'SWITCH_WORKSPACE',
        payload: { id }
      });
      if (updated.error) throw new Error(updated.error);

      set({
        activeWorkspaceId: id,
        loading: false
      });
      get().setToast({ message: `Switched to "${wsName}"`, type: 'success' });
      await get().refreshTabs();
    } catch (error) {
      set({ loading: false });
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  restoreWorkspace: async (id) => {
    const wsName = get().workspaces[id]?.name || 'Workspace';
    try {
      await chrome.runtime.sendMessage({
        type: 'RESTORE_WORKSPACE',
        payload: { id }
      });
      get().setToast({ message: `Opened "${wsName}" in new window`, type: 'success' });
    } catch (error) {
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  // Duplicate Tab management
  closeDuplicates: async (tabIds) => {
    try {
      await chrome.runtime.sendMessage({
        type: 'CLOSE_DUPLICATES',
        payload: { tabIds }
      });
      get().setToast({ message: `Closed ${tabIds.length} duplicate tab(s)`, type: 'success' });
      await get().refreshTabs();
    } catch (error) {
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  // Inactive Tab management
  suspendTabs: async (tabIds) => {
    try {
      const suspended = await chrome.runtime.sendMessage({
        type: 'SUSPEND_TABS',
        payload: { tabIds }
      });
      get().setToast({ message: `Suspended ${suspended.length} tab(s) to free memory`, type: 'success' });
      await get().refreshTabs();
    } catch (error) {
      get().setToast({ message: error.message, type: 'error' });
    }
  },

  // Manual grouping
  manualGroupTab: async (tabId, label, color) => {
    try {
      await chrome.runtime.sendMessage({
        type: 'MANUAL_GROUP_TAB',
        payload: { tabId, label, color }
      });
      await get().refreshTabs();
    } catch (err) {
      console.error(err);
    }
  },

  manualUngroupTab: async (tabId) => {
    try {
      await chrome.runtime.sendMessage({
        type: 'MANUAL_UNGROUP_TAB',
        payload: { tabId }
      });
      await get().refreshTabs();
    } catch (err) {
      console.error(err);
    }
  },

  // Settings
  updateSettings: async (payload) => {
    try {
      const updated = await chrome.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload
      });
      set({ settings: updated });
      get().setToast({ message: 'Settings saved', type: 'success' });
    } catch (error) {
      get().setToast({ message: error.message, type: 'error' });
    }
  }
}));

// Initialize storage listener to auto-sync workspaces and activeWorkspaceId across popup/sidepanel/background
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local') {
    const store = useStore.getState();
    let shouldHydrate = false;
    
    if (changes.workspaces) {
      useStore.setState({ workspaces: changes.workspaces.newValue || {} });
    }
    if (changes.activeWorkspaceId) {
      useStore.setState({ activeWorkspaceId: changes.activeWorkspaceId.newValue || null });
      shouldHydrate = true;
    }
    if (changes.settings) {
      useStore.setState({ settings: changes.settings.newValue || {} });
    }

    if (shouldHydrate) {
      store.refreshTabs();
    }
  }
});
