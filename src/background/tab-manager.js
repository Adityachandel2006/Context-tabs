/**
 * Tab Manager Utility for Chrome Extension
 */

/**
 * Add a tab to a Chrome tab group based on context
 * @param {number} tabId 
 * @param {string} label - Context label (e.g. "Coding")
 * @param {string} color - Tab group color (e.g. "cyan")
 * @returns {Promise<number>} Group ID
 */
export async function groupTabByContext(tabId, label, color) {
  try {
    const tab = await chrome.tabs.get(tabId);
    const windowId = tab.windowId;

    // Check if group already exists in the same window with this title
    const existingGroups = await chrome.tabGroups.query({ windowId });
    const matchingGroup = existingGroups.find(g => g.title === label);

    let groupId;
    if (matchingGroup) {
      // Add to existing group
      groupId = await chrome.tabs.group({ tabIds: [tabId], groupId: matchingGroup.id });
    } else {
      // Create new group
      groupId = await chrome.tabs.group({ tabIds: [tabId] });
      await chrome.tabGroups.update(groupId, {
        title: label,
        color: color || 'grey',
        collapsed: false
      });
    }
    return groupId;
  } catch (error) {
    console.error('Error grouping tab:', error);
    throw error;
  }
}

/**
 * Remove a tab from any group it belongs to
 * @param {number} tabId 
 */
export async function ungroupTab(tabId) {
  try {
    await chrome.tabs.ungroup([tabId]);
  } catch (error) {
    console.error('Error ungrouping tab:', error);
  }
}

/**
 * Unload a tab from memory (suspend it)
 * @param {number} tabId 
 * @returns {Promise<boolean>} Success status
 */
export async function suspendTab(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    // Do not discard active, pinned, discarded, or audio-playing tabs
    if (tab.active || tab.pinned || tab.discarded || tab.audible) {
      return false;
    }
    await chrome.tabs.discard(tabId);
    return true;
  } catch (error) {
    console.error(`Error suspending tab ${tabId}:`, error);
    return false;
  }
}

/**
 * Find tabs that have been inactive longer than threshold
 * @param {number} thresholdMs - Threshold in milliseconds
 * @param {object} lastActiveTimestamps - Record of tabId -> timestamp
 * @returns {Promise<Array>} List of inactive tabs
 */
export async function getInactiveTabs(thresholdMs, lastActiveTimestamps = {}) {
  try {
    const tabs = await chrome.tabs.query({});
    const now = Date.now();
    const inactive = [];

    for (const tab of tabs) {
      if (tab.active || tab.pinned || tab.discarded || tab.audible) {
        continue;
      }

      // Check last active timestamp
      const lastActive = lastActiveTimestamps[tab.id] || 0;
      const inactiveDuration = now - lastActive;

      // Only count if we have a recorded timestamp and it exceeds threshold
      if (lastActive > 0 && inactiveDuration > thresholdMs) {
        inactive.push({
          id: tab.id,
          url: tab.url,
          title: tab.title,
          favIconUrl: tab.favIconUrl,
          windowId: tab.windowId,
          lastActive,
          inactiveDurationMinutes: Math.round(inactiveDuration / 60000)
        });
      }
    }

    return inactive;
  } catch (error) {
    console.error('Error getting inactive tabs:', error);
    return [];
  }
}
