import React from 'react';
import { createRoot } from 'react-dom/client';
import { sha256, getHashPrefix } from '../utils/hash';
import { getVideosBatch, shouldBlockVideo, AILikelihood } from '../utils/api';
import { getSettings, getCachedClassification, setCachedClassification } from '../utils/storage';
import { VideoBlockUI } from './VideoBlockUI';
import { ReportButton } from './ReportButton';
import { ReportDialog } from './ReportDialog';

console.log('AIBlocker content script loaded');

// Track processed videos to avoid re-processing
const processedVideos = new Set<string>();

// Main function to scan and hide AI videos
async function scanAndHideAIVideos() {
  const settings = await getSettings();

  if (!settings.enabled || !settings.hideAIContent) {
    return;
  }

  // Handle watch page separately (show blocking UI instead of hiding)
  if (location.pathname === '/watch') {
    await handleWatchPage(settings);
    return;
  }

  // Find all video elements on the page
  const videoElements = document.querySelectorAll(
    'ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer, ytd-rich-item-renderer, ytd-reel-item-renderer'
  );

  const elementsArray = Array.from(videoElements);

  console.log(`Found ${elementsArray.length} video elements`);

  const videosToCheck: Array<{ element: Element; videoID: string }> = [];

  for (const element of elementsArray) {
    const videoID = extractVideoID(element);
    if (!videoID || processedVideos.has(videoID)) {
      continue;
    }

    // Check cache first
    const cached = await getCachedClassification(videoID);
    if (cached === true) {
      hideVideoElement(element, videoID);
      processedVideos.add(videoID);
      continue;
    } else if (cached === false) {
      processedVideos.add(videoID);
      continue;
    }

    videosToCheck.push({ element, videoID });
  }

  if (videosToCheck.length === 0) {
    return;
  }

  console.log(`Checking ${videosToCheck.length} videos with server`);

  // Hash all video IDs
  const videoHashes = await Promise.all(
    videosToCheck.map(async v => ({
      videoID: v.videoID,
      element: v.element,
      hash: await sha256(v.videoID),
      hashPrefix: getHashPrefix(await sha256(v.videoID)),
    }))
  );

  const hashPrefixes = videoHashes.map(v => v.hashPrefix);

  // Batch query to avoid N+1!
  try {
    const results = await getVideosBatch(hashPrefixes);

    // Process results
    const resultsMap = new Map(results.map(r => [r.videoId, r]));

    let hiddenCount = 0;

    for (const { videoID, element, hash } of videoHashes) {
      const result = resultsMap.get(videoID);

      if (result) {
        const shouldBlock = shouldBlockVideo(result.aiLikelihood, settings.sensitivity);

        // Cache the result
        await setCachedClassification(videoID, shouldBlock);

        if (shouldBlock) {
          hideVideoElement(element, videoID);
          hiddenCount++;
        }
      }

      processedVideos.add(videoID);
    }

    if (hiddenCount > 0) {
      console.log(`Hid ${hiddenCount} AI videos`);

      // Update badge
      chrome.runtime.sendMessage({
        type: 'UPDATE_BADGE',
        count: hiddenCount,
      });
    }
  } catch (error) {
    console.error('Error checking videos:', error);
  }
}

// Handle watch page - show blocking UI instead of hiding
async function handleWatchPage(settings: any) {
  const url = new URL(location.href);
  const videoID = url.searchParams.get('v');

  if (!videoID || processedVideos.has(videoID)) {
    return;
  }

  try {
    const hash = await sha256(videoID);
    const hashPrefix = getHashPrefix(hash);

    const results = await getVideosBatch([hashPrefix]);

    if (results.length > 0) {
      const videoStatus = results[0];
      const shouldBlock = shouldBlockVideo(videoStatus.aiLikelihood, settings.sensitivity);

      // Cache the result
      await setCachedClassification(videoID, shouldBlock);

      if (shouldBlock) {
        showBlockingUI(videoID, videoStatus.aiLikelihood, videoStatus.totalReports);
      }
    }

    processedVideos.add(videoID);
  } catch (error) {
    console.error('Error checking watch page video:', error);
  }
}

function extractVideoID(element: Element): string | null {
  // Handle watch page
  if (element.tagName === 'YTD-WATCH-FLEXY') {
    const url = new URL(location.href);
    return url.searchParams.get('v');
  }

  // Handle Shorts (ytd-reel-item-renderer)
  if (element.tagName === 'YTD-REEL-ITEM-RENDERER') {
    const link = element.querySelector('a') as HTMLAnchorElement;
    if (link?.href) {
      // Shorts URLs are like /shorts/VIDEO_ID
      const match = link.href.match(/\/shorts\/([a-zA-Z0-9_-]+)/);
      if (match) return match[1];
    }
  }

  // Try to find video ID from various YouTube elements
  const link = element.querySelector('a#video-title, a.yt-simple-endpoint') as HTMLAnchorElement;

  if (link?.href) {
    const url = new URL(link.href);
    return url.searchParams.get('v');
  }

  return null;
}

function hideVideoElement(element: Element, videoID: string) {
  const videoEl = element as HTMLElement;
  videoEl.style.display = 'none';
  videoEl.setAttribute('data-aiblocker-hidden', 'true');
  videoEl.setAttribute('data-video-id', videoID);

  console.log(`Hid AI video: ${videoID}`);
}

// Show blocking UI on watch page
function showBlockingUI(videoID: string, aiLikelihood: AILikelihood, totalReports: number) {
  // Find the video player container
  const playerContainer = document.querySelector('#movie_player, #player-container');

  if (!playerContainer) {
    console.error('Could not find player container');
    return;
  }

  // Create overlay container
  const overlay = document.createElement('div');
  overlay.id = 'aiblocker-overlay';
  overlay.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 10000;
    background: #000;
  `;

  // Mount React component
  const root = createRoot(overlay);
  root.render(<VideoBlockUI videoID={videoID} aiLikelihood={aiLikelihood} totalReports={totalReports} />);

  playerContainer.appendChild(overlay);

  console.log(`Blocked AI video on watch page: ${videoID}`);
}

// Observe DOM changes to catch dynamically loaded videos
function startObserver() {
  const observer = new MutationObserver((mutations) => {
    // Debounce the scan
    clearTimeout((window as any).aiBlockerScanTimeout);
    (window as any).aiBlockerScanTimeout = setTimeout(() => {
      scanAndHideAIVideos();
    }, 500);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  console.log('AIBlocker observer started');
}

// Initial scan
setTimeout(() => {
  scanAndHideAIVideos();
  startObserver();
}, 1000);

// Re-scan when navigating (YouTube is SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    processedVideos.clear(); // Clear cache on navigation
    setTimeout(scanAndHideAIVideos, 1000);
    setTimeout(addReportButton, 1500);
  }
}).observe(document, { subtree: true, childList: true });

// Add report button to video controls
function addReportButton() {
  // Only add on watch page
  if (location.pathname !== '/watch') {
    return;
  }

  // Check if button already exists
  if (document.getElementById('aiblocker-report-button')) {
    return;
  }

  // Find the right controls container (next to like/dislike buttons)
  const controlsContainer = document.querySelector('ytd-menu-renderer.ytd-watch-metadata > div#top-level-buttons-computed');

  if (!controlsContainer) {
    console.log('Could not find video controls container');
    return;
  }

  // Create a container for our button
  const buttonContainer = document.createElement('div');
  buttonContainer.id = 'aiblocker-report-button';
  buttonContainer.style.display = 'inline-flex';
  buttonContainer.style.alignItems = 'center';

  // Get current video ID
  const url = new URL(location.href);
  const videoID = url.searchParams.get('v');

  if (!videoID) {
    return;
  }

  // Render the report button
  const root = createRoot(buttonContainer);
  root.render(<ReportButton onClick={() => openReportDialog(videoID)} />);

  // Insert button into controls
  controlsContainer.appendChild(buttonContainer);

  console.log('Added report button to video controls');
}

// Open report dialog
function openReportDialog(videoID: string) {
  // Check if dialog already exists
  if (document.getElementById('aiblocker-report-dialog')) {
    return;
  }

  // Create dialog container
  const dialogContainer = document.createElement('div');
  dialogContainer.id = 'aiblocker-report-dialog';

  // Render the dialog
  const root = createRoot(dialogContainer);
  root.render(
    <ReportDialog
      videoID={videoID}
      onClose={() => {
        dialogContainer.remove();
      }}
    />
  );

  document.body.appendChild(dialogContainer);
}

// Initialize report button
setTimeout(addReportButton, 1500);

export {};