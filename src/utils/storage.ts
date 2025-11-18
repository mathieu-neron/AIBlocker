// User ID management
export async function getUserID(): Promise<string> {
  const result = await chrome.storage.local.get('aiBlocker_userID');

  if (result.aiBlocker_userID) {
    return result.aiBlocker_userID;
  }

  // Generate new user ID (random 32+ characters)
  const userID = generateUserID();
  await chrome.storage.local.set({ aiBlocker_userID: userID });
  return userID;
}

function generateUserID(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Settings
export interface Settings {
  enabled: boolean;
  hideAIContent: boolean;
  showBadge: boolean;
  sensitivity: 'strict' | 'normal' | 'permissive' | 'disabled';
  whitelistedChannels: string[];
  blacklistedChannels: string[];
  autoBlacklistChannels: boolean;
}

const defaultSettings: Settings = {
  enabled: true,
  hideAIContent: true,
  showBadge: true,
  sensitivity: 'normal',
  whitelistedChannels: [],
  blacklistedChannels: [],
  autoBlacklistChannels: true,
};

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get('settings');
  return { ...defaultSettings, ...result.settings };
}

export async function updateSettings(settings: Partial<Settings>): Promise<void> {
  const current = await getSettings();
  await chrome.storage.local.set({ settings: { ...current, ...settings } });
}

// Cache for video classifications
interface ClassificationCache {
  [videoID: string]: {
    isAI: boolean;
    timestamp: number;
  };
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getCachedClassification(videoID: string): Promise<boolean | null> {
  const result = await chrome.storage.local.get('classificationCache');
  const cache: ClassificationCache = result.classificationCache || {};

  const cached = cache[videoID];
  if (!cached) return null;

  // Check if cache is still valid
  if (Date.now() - cached.timestamp > CACHE_TTL) {
    return null;
  }

  return cached.isAI;
}

export async function setCachedClassification(videoID: string, isAI: boolean): Promise<void> {
  const result = await chrome.storage.local.get('classificationCache');
  const cache: ClassificationCache = result.classificationCache || {};

  cache[videoID] = {
    isAI,
    timestamp: Date.now(),
  };

  await chrome.storage.local.set({ classificationCache: cache });
}