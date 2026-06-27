/**
 * Finds duplicate tabs currently open in the browser
 * @param {Array} tabs - List of chrome.tabs.Tab objects 
 * @returns {Array} List of duplicate tab groups with duplicates marked
 */
export function detectDuplicateTabs(tabs) {
  const urlMap = new Map();
  const duplicates = [];

  // Group tabs by cleaned URL (ignore hash/search params if needed, but let's do exact URL matching for safety)
  tabs.forEach(tab => {
    if (!tab.url) return;
    
    // Normalize url (strip trailing slashes)
    let cleanUrl = tab.url;
    try {
      const urlObj = new URL(tab.url);
      cleanUrl = urlObj.origin + urlObj.pathname + urlObj.search;
      // Remove trailing slash
      if (cleanUrl.endsWith('/')) {
        cleanUrl = cleanUrl.slice(0, -1);
      }
    } catch (e) {
      // Fallback to raw url
    }

    if (!urlMap.has(cleanUrl)) {
      urlMap.set(cleanUrl, []);
    }
    urlMap.get(cleanUrl).push(tab);
  });

  // Filter groups that have more than 1 tab
  for (const [url, tabGroup] of urlMap.entries()) {
    if (tabGroup.length > 1) {
      // Sort by active status first, then by last accessed or ID (keep active tab or oldest tab)
      tabGroup.sort((a, b) => {
        if (a.active && !b.active) return -1;
        if (!a.active && b.active) return 1;
        // Keep the older one or the one with lower ID
        return a.id - b.id;
      });

      // The first tab in sorted order is the "original" (keep)
      // The rest are duplicates (can be closed)
      const original = tabGroup[0];
      const extraTabs = tabGroup.slice(1).map(tab => ({
        id: tab.id,
        url: tab.url,
        title: tab.title,
        favIconUrl: tab.favIconUrl,
        windowId: tab.windowId,
        groupId: tab.groupId,
        originalTitle: original.title
      }));

      duplicates.push({
        url,
        original: {
          id: original.id,
          title: original.title,
          windowId: original.windowId
        },
        items: extraTabs
      });
    }
  }

  return duplicates;
}
