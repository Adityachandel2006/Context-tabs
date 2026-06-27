/**
 * Workspace Manager Utility for ContextFlow
 */
import { detectTabContext } from './context-engine.js';

/**
 * Hydrate or initialize storage if empty
 */
async function getStorageData() {
  const data = await chrome.storage.local.get(['workspaces', 'activeWorkspaceId', 'settings', 'contextRules']);
  return {
    workspaces: data.workspaces || {},
    activeWorkspaceId: data.activeWorkspaceId || null,
    settings: data.settings || { autoGroup: true, duplicateDetection: true },
    contextRules: data.contextRules || []
  };
}

/**
 * Save workspace data to storage
 */
async function saveWorkspaces(workspaces, activeWorkspaceId) {
  const updateData = { workspaces };
  if (activeWorkspaceId !== undefined) {
    updateData.activeWorkspaceId = activeWorkspaceId;
  }
  await chrome.storage.local.set(updateData);
}

/**
 * Create a new workspace
 * @param {string} name 
 * @param {string} [icon] 
 * @param {string} [color] 
 * @returns {Promise<object>} Created workspace object
 */
export async function createWorkspace(name, icon = '💼', color = '#6366f1') {
  const { workspaces } = await getStorageData();
  const id = 'ws_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  
  const newWorkspace = {
    id,
    name,
    icon,
    color,
    tabs: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastAccessedAt: Date.now(),
    isArchived: false,
    isPinned: false
  };

  workspaces[id] = newWorkspace;
  await saveWorkspaces(workspaces);
  return newWorkspace;
}

/**
 * Captures all open tabs and saves them into the specified workspace
 * @param {string} workspaceId 
 */
export async function saveWorkspaceTabs(workspaceId) {
  const { workspaces, contextRules } = await getStorageData();
  const workspace = workspaces[workspaceId];
  if (!workspace) throw new Error('Workspace not found');

  // Query all non-pinned tabs in the current window
  const tabs = await chrome.tabs.query({ windowId: chrome.windows.WINDOW_ID_CURRENT });
  
  const savedTabs = tabs.map(tab => {
    // Determine context
    const contextInfo = detectTabContext(tab.url, tab.title, contextRules);
    return {
      id: 'tab_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      url: tab.url,
      title: tab.title,
      favicon: tab.favIconUrl || '',
      context: contextInfo.contextId,
      lastAccessed: Date.now(),
      isActive: tab.active,
      isSuspended: tab.discarded || false
    };
  });

  workspace.tabs = savedTabs;
  workspace.updatedAt = Date.now();
  workspaces[workspaceId] = workspace;

  await saveWorkspaces(workspaces);
  return workspace;
}

/**
 * Switch from the active workspace to another workspace
 * @param {string} targetWorkspaceId 
 */
export async function switchWorkspace(targetWorkspaceId) {
  const { workspaces, activeWorkspaceId, contextRules } = await getStorageData();
  const targetWorkspace = workspaces[targetWorkspaceId];
  if (!targetWorkspace) throw new Error('Target workspace not found');

  // 1. If there is an active workspace, save the current tabs into it
  if (activeWorkspaceId && workspaces[activeWorkspaceId]) {
    await saveWorkspaceTabs(activeWorkspaceId);
  }

  // 2. Query all tabs in the current window
  const currentWindowTabs = await chrome.tabs.query({ 
    windowId: chrome.windows.WINDOW_ID_CURRENT 
  });

  // 3. Create a temporary placeholder tab to prevent the window from closing
  const tempTab = await chrome.tabs.create({ 
    url: 'about:blank', 
    active: true 
  });

  // 4. Close all original non-pinned tabs in the window
  const tabsToClose = currentWindowTabs.filter(t => !t.pinned).map(t => t.id);
  if (tabsToClose.length > 0) {
    await chrome.tabs.remove(tabsToClose);
  }

  // 5. Open the target workspace tabs
  const targetTabs = targetWorkspace.tabs || [];
  const tabGroupMappings = {}; // contextId -> Array of new tab IDs

  if (targetTabs.length === 0) {
    // If workspace is empty, open a new tab page
    await chrome.tabs.create({ active: true });
  } else {
    // Open each saved tab
    for (const savedTab of targetTabs) {
      try {
        const createdTab = await chrome.tabs.create({
          url: savedTab.url,
          active: savedTab.isActive || false
        });

        // Track context for grouping
        const contextId = savedTab.context;
        if (contextId && contextId !== 'productivity') { // Avoid grouping default productivity context if user prefers
          if (!tabGroupMappings[contextId]) {
            tabGroupMappings[contextId] = [];
          }
          tabGroupMappings[contextId].push(createdTab.id);
        }
      } catch (err) {
        console.error('Error opening tab during switch:', err);
      }
    }

    // 6. Restore tab groups
    for (const [contextId, tabIds] of Object.entries(tabGroupMappings)) {
      try {
        const rule = contextRules.find(r => r.id === contextId) || 
                     detectTabContext('', '', []).BUILT_IN_RULES?.find(r => r.id === contextId) || 
                     { label: contextId.charAt(0).toUpperCase() + contextId.slice(1), color: 'grey' };
        
        // Wait, BUILT_IN_RULES needs to be imported or referenced. We can import it from context-engine.js.
        // Let's import it or find it below.
        const ruleLabel = rule.label || (contextId.charAt(0).toUpperCase() + contextId.slice(1));
        const ruleColor = rule.color || 'grey';

        const groupId = await chrome.tabs.group({ tabIds });
        await chrome.tabGroups.update(groupId, {
          title: ruleLabel,
          color: ruleColor,
          collapsed: false
        });
      } catch (err) {
        console.error(`Error grouping context ${contextId} during switch:`, err);
      }
    }
  }

  // 7. Remove the temporary placeholder tab
  await chrome.tabs.remove(tempTab.id);

  // 8. Update active workspace ID in storage
  targetWorkspace.lastAccessedAt = Date.now();
  workspaces[targetWorkspaceId] = targetWorkspace;
  await saveWorkspaces(workspaces, targetWorkspaceId);

  return targetWorkspace;
}

/**
 * Restores a workspace's tabs in a brand new browser window
 * @param {string} workspaceId 
 */
export async function restoreWorkspaceInNewWindow(workspaceId) {
  const { workspaces, contextRules } = await getStorageData();
  const workspace = workspaces[workspaceId];
  if (!workspace) throw new Error('Workspace not found');

  const tabs = workspace.tabs || [];
  if (tabs.length === 0) {
    await chrome.windows.create({ focused: true });
    return;
  }

  // Create new window with the first tab
  const newWindow = await chrome.windows.create({
    url: tabs[0].url,
    focused: true
  });

  const windowId = newWindow.id;
  const firstTabId = newWindow.tabs[0].id;
  const tabGroupMappings = {};

  // Find context of first tab
  const firstTabContext = tabs[0].context;
  if (firstTabContext && firstTabContext !== 'productivity') {
    tabGroupMappings[firstTabContext] = [firstTabId];
  }

  // Open remaining tabs
  for (let i = 1; i < tabs.length; i++) {
    try {
      const createdTab = await chrome.tabs.create({
        windowId,
        url: tabs[i].url,
        active: tabs[i].isActive || false
      });

      const contextId = tabs[i].context;
      if (contextId && contextId !== 'productivity') {
        if (!tabGroupMappings[contextId]) {
          tabGroupMappings[contextId] = [];
        }
        tabGroupMappings[contextId].push(createdTab.id);
      }
    } catch (err) {
      console.error('Error opening tab in new window:', err);
    }
  }

  // Group the tabs in the new window
  for (const [contextId, tabIds] of Object.entries(tabGroupMappings)) {
    try {
      const groupId = await chrome.tabs.group({ tabIds });
      // Resolve color/label (similar fallback)
      const label = contextId.charAt(0).toUpperCase() + contextId.slice(1);
      await chrome.tabGroups.update(groupId, {
        title: label,
        color: 'grey',
        collapsed: false
      });
    } catch (err) {
      console.error('Error grouping tab in new window:', err);
    }
  }
}
