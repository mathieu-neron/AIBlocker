# Quick Setup Guide

## ✅ Status

**Extension is BUILT and ready to load!**

## 📦 What You Have

1. **AIBlockerServer** - Running on http://localhost:8080
2. **AIBlocker Extension** - Built in `dist/` folder

## 🚀 Load Extension in Chrome

### Step 1: Open Extensions Page
1. Open Chrome
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)

### Step 2: Load Extension
1. Click "Load unpacked" button
2. Navigate to: `C:\Users\mathi\work\AIBlocker\dist`
3. Select the `dist` folder
4. Click "Select Folder"

### Step 3: Verify Installation
You should see:
- Extension card with "AI Content Blocker"
- Version 1.0.0
- Icon (if you add images to public/icons/)

## 🧪 Test the Extension

### Test 1: Open YouTube
1. Go to https://www.youtube.com
2. Open DevTools (F12)
3. Check Console for: `[AIBlocker] content script loaded`

### Test 2: Report a Video
1. Open any YouTube video
2. Click the extension icon in Chrome toolbar
3. You should see the popup with:
   - Settings toggles
   - "Report This Video" section
   - Video ID displayed
4. Click "Report as AI" or "Report as Human"
5. Should see "✓ Reported as..." message

### Test 3: Check Server
Open server terminal - you should see:
```
[2024-09-29T...] POST /api/classifications
```

### Test 4: Hide AI Videos
1. Report a video as AI content (from Test 2)
2. Go to YouTube home page
3. That video should be hidden from your feed!

## 🐛 Troubleshooting

### Extension doesn't load
- Make sure you're loading the `dist` folder, not root folder
- Check Chrome console for errors

### Can't connect to server
- Make sure AIBlockerServer is running: `http://localhost:8080/api/health`
- Check `manifest.json` has correct server URL

### Videos not hiding
- Check extension settings (click icon) - make sure "Hide AI Content" is enabled
- Open DevTools on YouTube and check console for errors
- Server must return classifications for videos

### Popup won't open
- Check popup.html is in dist folder
- Check popup.js was built correctly
- Look for errors in Chrome extensions page

## 🔧 Development Mode

### Watch Mode (Auto-rebuild)
```bash
cd C:\Users\mathi\work\AIBlocker
npm run watch
```

After changes:
1. Save your files
2. Go to `chrome://extensions/`
3. Click the refresh icon on AIBlocker card

## 📝 Next Steps

1. **Add Icons**: Create icon16.png, icon48.png, icon128.png in `public/icons/`
2. **Test Feed Hiding**: Report several videos as AI, then browse YouTube
3. **Test Batch Queries**: Open YouTube home (lots of videos) and check Network tab
4. **Customize**: Edit popup styles, content script behavior, etc.

## 🎯 Key Files to Edit

- `src/content/content.tsx` - Main logic for hiding videos
- `src/popup/Popup.tsx` - Popup UI
- `src/utils/api.ts` - API calls to server
- `public/manifest.json` - Extension configuration

## 💡 Tips

- Use `console.log()` in content script to debug
- Check Network tab in DevTools to see API calls
- Extension auto-reloads content scripts, but popup requires manual refresh
- Server data persists in SQLite database

---

**You're all set! The extension is ready to use.** 🎉