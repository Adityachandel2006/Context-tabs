/**
 * ContextFlow Service Worker Entry Point (Manifest V3)
 */
import { detectTabContext, BUILT_IN_RULES } from './context-engine.js';
import { groupTabByContext, ungroupTab, suspendTab, getInactiveTabs } from './tab-manager.js';
import { detectDuplicateTabs } from './duplicate-detector.js';
import { createWorkspace, saveWorkspaceTabs, switchWorkspace, restoreWorkspaceInNewWindow } from './workspace-manager.js';

// Initialize extension data on install
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('ContextFlow Extension installed. Details:', details);

  const data = await chrome.storage.local.get(['workspaces', 'settings', 'contextRules', 'tabTimestamps']);
  
  const updates = {};
  
  if (!data.settings) {
    updates.settings = {
      autoGroup: true,
      aiEnabled: false,
      geminiApiKey: '',
      inactiveThresholdMin: 30, // 30 minutes
      duplicateDetection: true,
      theme: 'dark'
    };
  }

  if (!data.workspaces || Object.keys(data.workspaces).length === 0) {
    updates.workspaces = {};
    updates.activeWorkspaceId = null;
  }

  if (!data.contextRules) {
    updates.contextRules = [];
  }

  if (!data.tabTimestamps) {
    updates.tabTimestamps = {};
  }

  if (Object.keys(updates).length > 0) {
    await chrome.storage.local.set(updates);
  }

  // Create default workspace if none exist
  const currentWorkspaces = updates.workspaces || data.workspaces || {};
  if (Object.keys(currentWorkspaces).length === 0) {
    const defaultWS = await createWorkspace('My First Workspace', '🚀', '#6366f1');
    await chrome.storage.local.set({ activeWorkspaceId: defaultWS.id });
  }

  // Create alarm for checking inactive tabs (runs every 5 minutes)
  await chrome.alarms.create('check-inactive-tabs', { periodInMinutes: 5 });

  // Initialize context menus
  setupContextMenus();
});

// Helper: Update tab timestamp
async function updateTabTimestamp(tabId) {
  if (!tabId) return;
  const data = await chrome.storage.local.get('tabTimestamps');
  const timestamps = data.tabTimestamps || {};
  timestamps[tabId] = Date.now();
  await chrome.storage.local.set({ tabTimestamps: timestamps });
}

// Helper: Remove tab timestamp
async function removeTabTimestamp(tabId) {
  if (!tabId) return;
  const data = await chrome.storage.local.get('tabTimestamps');
  const timestamps = data.tabTimestamps || {};
  delete timestamps[tabId];
  await chrome.storage.local.set({ tabTimestamps: timestamps });
}

// Tab Events: Track last active timestamps
chrome.tabs.onActivated.addListener((activeInfo) => {
  updateTabTimestamp(activeInfo.tabId);
});

chrome.tabs.onRemoved.addListener((tabId) => {
  removeTabTimestamp(tabId);
});

// Tab Events: Auto tab grouping on update
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // We only run grouping once the page has finished loading (title and URL are fully set)
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('about:')) {
    
    // Update active timestamp
    await updateTabTimestamp(tabId);

    const { settings, contextRules } = await chrome.storage.local.get(['settings', 'contextRules']);
    const autoGroupEnabled = settings?.autoGroup ?? true;

    if (autoGroupEnabled) {
      // Run context detection
      const contextInfo = detectTabContext(tab.url, tab.title, contextRules || []);
      
      // If we found a specific non-productivity context, group it!
      // In this version, we will group all contexts except 'productivity' which remains ungrouped by default
      if (contextInfo.contextId && contextInfo.contextId !== 'productivity') {
        try {
          await groupTabByContext(tabId, contextInfo.label, contextInfo.color);
        } catch (e) {
          console.error('Auto grouping error:', e);
        }
      }
    }
  }
});

// Alarm Handler: Periodically clean up/suspend inactive tabs
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'check-inactive-tabs') {
    const { settings, tabTimestamps } = await chrome.storage.local.get(['settings', 'tabTimestamps']);
    const thresholdMin = settings?.inactiveThresholdMin || 30;
    const thresholdMs = thresholdMin * 60 * 1000;

    const inactiveTabsList = await getInactiveTabs(thresholdMs, tabTimestamps || {});
    
    // For auto-management (future enhancement or dashboard prompt)
    console.log(`Found ${inactiveTabsList.length} inactive tabs.`);
  }
});

// Context Menu Setup
function setupContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'contextflow-save-tab',
      title: 'Add Tab to Current Workspace',
      contexts: ['page']
    });
    chrome.contextMenus.create({
      id: 'contextflow-suspend-tab',
      title: 'Suspend Inactive Tab',
      contexts: ['page']
    });
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'contextflow-save-tab') {
    const { activeWorkspaceId } = await chrome.storage.local.get('activeWorkspaceId');
    if (activeWorkspaceId) {
      await saveWorkspaceTabs(activeWorkspaceId);
      // We can broadcast a message to the sidebar to refresh
      chrome.runtime.sendMessage({ type: 'WORKSPACE_UPDATED' }).catch(() => {});
    }
  } else if (info.menuItemId === 'contextflow-suspend-tab') {
    if (tab && tab.id) {
      await suspendTab(tab.id);
    }
  }
});

// Central Runtime Message Listener
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Handle async response
  const handleMessageAsync = async () => {
    try {
      const { workspaces, activeWorkspaceId, settings, contextRules, tabTimestamps } = await chrome.storage.local.get([
        'workspaces', 'activeWorkspaceId', 'settings', 'contextRules', 'tabTimestamps'
      ]);

      switch (message.type) {
        case 'GET_ACTIVE_TABS': {
          const tabs = await chrome.tabs.query({ windowId: chrome.windows.WINDOW_ID_CURRENT });
          return tabs.map(t => {
            const contextInfo = detectTabContext(t.url, t.title, contextRules || []);
            return {
              id: t.id,
              url: t.url,
              title: t.title,
              favicon: t.favIconUrl || '',
              pinned: t.pinned,
              active: t.active,
              discarded: t.discarded,
              groupId: t.groupId,
              context: contextInfo.contextId,
              contextLabel: contextInfo.label,
              contextColor: contextInfo.color
            };
          });
        }

        case 'GET_WORKSPACES': {
          return workspaces || {};
        }

        case 'CREATE_WORKSPACE': {
          const { name, icon, color } = message.payload;
          const newWS = await createWorkspace(name, icon, color);
          return newWS;
        }

        case 'DELETE_WORKSPACE': {
          const { id } = message.payload;
          const updatedWorkspaces = { ...workspaces };
          delete updatedWorkspaces[id];
          
          let nextActiveId = activeWorkspaceId;
          if (activeWorkspaceId === id) {
            const keys = Object.keys(updatedWorkspaces);
            nextActiveId = keys.length > 0 ? keys[0] : null;
          }
          
          await chrome.storage.local.set({ 
            workspaces: updatedWorkspaces, 
            activeWorkspaceId: nextActiveId 
          });
          return { workspaces: updatedWorkspaces, activeWorkspaceId: nextActiveId };
        }

        case 'SAVE_WORKSPACE': {
          const { id } = message.payload;
          const updated = await saveWorkspaceTabs(id);
          return updated;
        }

        case 'RESTORE_WORKSPACE': {
          const { id } = message.payload;
          await restoreWorkspaceInNewWindow(id);
          return true;
        }

        case 'SWITCH_WORKSPACE': {
          const { id } = message.payload;
          const switched = await switchWorkspace(id);
          return switched;
        }

        case 'DETECT_DUPLICATES': {
          const tabs = await chrome.tabs.query({ windowId: chrome.windows.WINDOW_ID_CURRENT });
          const duplicates = detectDuplicateTabs(tabs);
          return duplicates;
        }

        case 'CLOSE_DUPLICATES': {
          const { tabIds } = message.payload;
          if (tabIds && tabIds.length > 0) {
            await chrome.tabs.remove(tabIds);
          }
          return true;
        }

        case 'GET_INACTIVE_TABS': {
          const minutes = message.payload?.thresholdMinutes || settings?.inactiveThresholdMin || 30;
          const thresholdMs = minutes * 60 * 1000;
          const inactive = await getInactiveTabs(thresholdMs, tabTimestamps || {});
          return inactive;
        }

        case 'SUSPEND_TABS': {
          const { tabIds } = message.payload;
          const results = [];
          for (const tabId of tabIds) {
            const suspended = await suspendTab(tabId);
            if (suspended) results.push(tabId);
          }
          return results;
        }

        case 'MANUAL_GROUP_TAB': {
          const { tabId, label, color } = message.payload;
          const groupId = await groupTabByContext(tabId, label, color);
          return groupId;
        }

        case 'MANUAL_UNGROUP_TAB': {
          const { tabId } = message.payload;
          await ungroupTab(tabId);
          return true;
        }

        case 'GET_SETTINGS': {
          return settings || {};
        }

        case 'UPDATE_SETTINGS': {
          const updatedSettings = { ...settings, ...message.payload };
          await chrome.storage.local.set({ settings: updatedSettings });
          return updatedSettings;
        }

        default:
          throw new Error(`Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error(`Error handling message ${message.type}:`, error);
      return { error: error.message };
    }
  };

  handleMessageAsync().then(sendResponse);
  return true; // Keep message channel open for async response
});
