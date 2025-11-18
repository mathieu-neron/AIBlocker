# AIBlocker - AI Content Blocker Chrome Extension

✅ **Extension built successfully!**

Modern Chrome extension built with **React + TypeScript** to block AI-generated content on YouTube using crowdsourced classifications.

## 🎯 Features

- **React-based UI**: Modern functional components for easy state management
- **Batch API calls**: Prevents N+1 queries when checking multiple videos
- **Privacy-first**: Video IDs are hashed before sending to server
- **Crowdsourced**: Report videos as AI or human content
- **Real-time hiding**: AI videos automatically hidden from YouTube feed
- **Caching**: Local caching to minimize API calls

## 🏗️ Architecture

### Content Script (content.tsx)
- Scans YouTube page for video elements
- Extracts video IDs from DOM
- **Batch queries** server for classifications (prevents N+1!)
- Hides AI videos from feed
- Observes DOM mutations to catch dynamically loaded videos

### Popup (Popup.tsx)
- React component for extension popup
- Toggle settings (enable/disable, hide AI content)
- Report current video as AI or human
- Shows current video ID

### Background Service Worker
- Manages user ID generation
- Updates badge count
- Handles message passing

### Utils
- `api.ts`: API client for AIBlockerServer
- `hash.ts`: SHA256 hashing for privacy
- `storage.ts`: Chrome storage wrapper with caching

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Chrome/Chromium browser
- AIBlockerServer running on http://localhost:8080

### Build

```bash
# Install dependencies (already done)
npm install

# Build extension
npm run build

# Watch mode for development
npm run watch
```

### Load in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder in this project
5. Extension is now installed!

## 📁 Project Structure

```
AIBlocker/
├── src/
│   ├── background/
│   │   └── background.ts      # Service worker
│   ├── content/
│   │   ├── content.tsx         # Main content script (React)
│   │   └── content.css         # Styling for hidden videos
│   ├── popup/
│   │   ├── Popup.tsx           # React popup component
│   │   ├── popup.tsx           # Popup entry point
│   │   └── popup.css           # Popup styling
│   └── utils/
│       ├── api.ts              # API client
│       ├── hash.ts             # Hashing utilities
│       └── storage.ts          # Storage management
├── public/
│   ├── manifest.json           # Chrome extension manifest
│   ├── popup.html              # Popup HTML
│   └── icons/                  # Extension icons
├── dist/                       # Built extension (load this in Chrome)
├── webpack.config.js           # Build configuration
├── tsconfig.json               # TypeScript configuration
└── package.json
```

## 🔧 How It Works

### 1. Feed Scanning
```typescript
// Finds all video elements on YouTube
const videoElements = document.querySelectorAll(
  'ytd-video-renderer, ytd-grid-video-renderer, ...'
);
```

### 2. Batch Query (N+1 Prevention!)
```typescript
// Hash all video IDs
const hashes = await Promise.all(videos.map(v => sha256(v.videoID)));

// Single API call for all videos
const results = await getClassificationsBatch(hashes);

// Process and hide AI videos
results.forEach(result => {
  if (isVideoAIContent(result.classifications)) {
    hideVideoElement(element);
  }
});
```

### 3. Reporting
Users can report videos via the popup:
```typescript
<button onClick={reportAsAI}>Report as AI</button>
<button onClick={reportAsHuman}>Report as Human</button>
```

## 🎨 UI Components

### Popup
- Modern gradient header
- Toggle switches for settings
- Reporting buttons
- Status messages

### Content Script
- Invisibly hides AI videos (display: none)
- Adds data attributes for debugging
- Updates badge count

## ⚙️ Configuration

Settings stored in Chrome local storage:
- `enabled`: Master switch
- `hideAIContent`: Hide or just mark AI videos
- `showBadge`: Show count badge on icon
- `minimumVotes`: Minimum votes to hide (future)

## 🔐 Privacy

- Video IDs are hashed (SHA256) before sending
- Only hash prefixes (5 chars) sent to server
- User IDs are random 32+ character strings
- Classifications cached locally (5 min TTL)

## 🐛 Debugging

Open Chrome DevTools on YouTube:
```javascript
// Check console logs
[AIBlocker] Found 20 video elements
[AIBlocker] Checking 15 videos with server
[AIBlocker] Hid 3 AI videos
```

## 📊 Performance

- **Batch queries**: 1 API call for 50 videos (vs 50 calls)
- **Caching**: 5-minute TTL reduces server load
- **Debouncing**: DOM observer debounced to 500ms
- **Lazy loading**: Only processes visible videos

## 🚀 Future Enhancements

- [ ] Add visual badges instead of hiding
- [ ] Confidence level filtering
- [ ] Whitelist specific channels
- [ ] Statistics dashboard
- [ ] Vote on classifications inline
- [ ] Export/import settings
- [ ] Dark mode

## 🔗 Related

- Server: [AIBlockerServer](../AIBlockerServer)
- Inspired by [SponsorBlock](https://github.com/ajayyy/SponsorBlock)

## 📝 License

ISC

---

**Built with ❤️ using React + TypeScript**