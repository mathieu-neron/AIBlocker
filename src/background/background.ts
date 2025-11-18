// Background service worker for Chrome extension
console.log('AIBlocker background service worker loaded');

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_USER_ID') {
    chrome.storage.local.get('userID').then(result => {
      if (result.userID) {
        sendResponse({ userID: result.userID });
      } else {
        // Generate new user ID
        const userID = generateUserID();
        chrome.storage.local.set({ userID }).then(() => {
          sendResponse({ userID });
        });
      }
    });
    return true; // Keep channel open for async response
  }

  if (request.type === 'UPDATE_BADGE') {
    updateBadge(request.count, sender.tab?.id);
    sendResponse({ success: true });
    return false;
  }

  return false;
});

function generateUserID(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

function updateBadge(count: number, tabId?: number) {
  if (!tabId) return;

  if (count > 0) {
    chrome.action.setBadgeText({ text: count.toString(), tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#FF0000', tabId });
  } else {
    chrome.action.setBadgeText({ text: '', tabId });
  }
}

export {};