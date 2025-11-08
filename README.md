# X Tweet Length Color Coder

A Chrome extension that color-codes tweets on X.com (Twitter) in real-time based on their character length, making it easy to identify short, medium, and long tweets at a glance.

## Features

- **Real-time Color Coding**: Automatically color-codes tweets as they load
- **Visual Indicators**: Colored borders and info badges on each tweet
- **Character Count Display**: Shows exact character count in the badge
- **Toggle On/Off**: Easy toggle button in extension popup
- **Modular Algorithm**: Easy-to-swap `analyzeTweet()` function for custom logic
- **Persistent Settings**: Remembers your on/off preference

## Color Logic

The extension categorizes tweets into three categories:

| Category | Character Range | Border Color | Badge |
|----------|----------------|--------------|-------|
| **Short** | < 50 characters | 🔴 Red (#ef4444) | "Short (X chars)" |
| **Medium** | 50-150 characters | 🟡 Yellow (#eab308) | "Medium (X chars)" |
| **Long** | > 150 characters | 🟢 Green (#22c55e) | "Long (X chars)" |

## Installation

### Option 1: Load Unpacked Extension (Development)

1. **Download or Clone** this repository to your local machine

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or click Menu → Extensions → Manage Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the folder containing this extension
   - The extension should now appear in your extensions list

5. **Generate Icons** (Optional)
   - If icons don't display, you can generate them from the SVG:
   ```bash
   # Using ImageMagick or similar tool
   convert icons/icon.svg -resize 16x16 icons/icon16.png
   convert icons/icon.svg -resize 48x48 icons/icon48.png
   convert icons/icon.svg -resize 128x128 icons/icon128.png
   ```
   - Or use any online SVG to PNG converter

6. **Visit X.com**
   - Navigate to https://x.com or https://twitter.com
   - Tweets should automatically be color-coded

### Option 2: Chrome Web Store (Future)

_This extension is not yet published to the Chrome Web Store._

## Usage

### Enabling/Disabling the Extension

1. Click the extension icon in your Chrome toolbar
2. Click the toggle switch to enable or disable color-coding
3. The change takes effect immediately on the current page

### How It Works

The extension:
1. Scans for tweet elements on the page
2. Extracts the text content from each tweet
3. Analyzes the character count using the `analyzeTweet()` function
4. Applies a colored border and info badge based on the length
5. Monitors for new tweets using a `MutationObserver`

## Customization

### Modifying the Color Algorithm

The color-coding logic is contained in a single, easily modifiable function in `content.js`:

```javascript
function analyzeTweet(text) {
  const charCount = text.length;

  if (charCount < 50) {
    return {
      color: 'red',
      reason: `Short (${charCount} chars)`,
      charCount: charCount
    };
  } else if (charCount <= 150) {
    return {
      color: 'yellow',
      reason: `Medium (${charCount} chars)`,
      charCount: charCount
    };
  } else {
    return {
      color: 'green',
      reason: `Long (${charCount} chars)`,
      charCount: charCount
    };
  }
}
```

**To customize:**
1. Open `content.js`
2. Modify the `analyzeTweet()` function
3. Change the character thresholds, colors, or add new categories
4. Reload the extension in Chrome

**Example custom algorithm** (sentiment-based, if you add sentiment analysis):
```javascript
function analyzeTweet(text) {
  const sentiment = analyzeSentiment(text); // Your sentiment function

  if (sentiment > 0.5) {
    return {
      color: 'green',
      reason: 'Positive',
      charCount: text.length
    };
  } else if (sentiment < -0.5) {
    return {
      color: 'red',
      reason: 'Negative',
      charCount: text.length
    };
  } else {
    return {
      color: 'yellow',
      reason: 'Neutral',
      charCount: text.length
    };
  }
}
```

### Styling

Edit `styles.css` to customize:
- Badge appearance (size, position, transparency)
- Border thickness and style
- Colors and hover effects

## File Structure

```
.
├── manifest.json          # Chrome extension manifest (V3)
├── content.js            # Main content script with tweet analysis
├── popup.html            # Extension popup UI
├── popup.js              # Popup toggle logic
├── styles.css            # Styles for badges and borders
├── icons/
│   ├── icon.svg          # Source SVG icon
│   ├── icon16.png        # 16x16 toolbar icon
│   ├── icon48.png        # 48x48 extension icon
│   └── icon128.png       # 128x128 store icon
└── README.md             # This file
```

## Technical Details

- **Manifest Version**: V3
- **Permissions**: `storage`, `activeTab`
- **Host Permissions**: `https://x.com/*`, `https://twitter.com/*`
- **Content Script**: Runs at `document_end`
- **Tweet Detection**: Uses `MutationObserver` for dynamic content
- **State Management**: Chrome Storage Sync API

## Browser Compatibility

- ✅ Google Chrome (Manifest V3)
- ✅ Microsoft Edge (Chromium-based)
- ✅ Brave Browser
- ✅ Other Chromium-based browsers

## Known Limitations

- Only works on X.com and Twitter.com
- Requires page reload if enabled/disabled mid-session (or manual toggle)
- Badge position may overlap with tweet content in some layouts

## Troubleshooting

### Extension not working?

1. **Refresh the page** after installing or enabling the extension
2. **Check Developer Mode** is enabled in `chrome://extensions/`
3. **Verify permissions** - ensure the extension has access to X.com
4. **Check console** - open DevTools (F12) and look for error messages

### Tweets not being color-coded?

1. **Ensure extension is enabled** - click the extension icon and check toggle
2. **Verify you're on X.com** - extension only works on x.com/twitter.com
3. **Check for conflicts** - disable other X.com extensions temporarily
4. **Reload extension** - go to `chrome://extensions/` and click the reload icon

### Badge not showing?

1. **Check styles** - badges may be hidden by tweet content
2. **Inspect element** - use DevTools to verify badge is in the DOM
3. **Try different tweets** - some tweet layouts may cause issues

## Contributing

This is a simple, functional Chrome extension. Feel free to:
- Report bugs or issues
- Suggest new features or color algorithms
- Submit pull requests with improvements

## License

MIT License - feel free to use and modify as needed.

## Version History

### v1.0.0 (Initial Release)
- Real-time tweet color-coding based on character length
- Red (short), Yellow (medium), Green (long) color scheme
- Toggle on/off functionality
- Info badges with character counts
- MutationObserver for dynamic content

## Credits

Built with vanilla JavaScript and Chrome Extension Manifest V3.

---

**Enjoy clearer tweet browsing! 🎨**
