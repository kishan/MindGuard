# CLAUDE.md - AI Assistant Guide for MindGuard (X Tweet Length Color Coder)

This document provides a comprehensive guide for AI assistants working on the MindGuard Chrome extension project.

## Project Overview

**Project Name**: MindGuard (X Tweet Length Color Coder)
**Type**: Chrome Extension (Manifest V3)
**Purpose**: Real-time color-coding of tweets on X.com (Twitter) based on character length
**Version**: 1.0.0
**Technology Stack**: Vanilla JavaScript, Chrome Extension APIs, CSS3

### Key Features
- Real-time tweet analysis and color-coding
- Visual indicators (colored borders + info badges)
- Character count display
- Toggle on/off functionality
- Persistent user preferences via Chrome Storage API
- Dynamic content detection using MutationObserver

## Codebase Structure

```
MindGuard/
├── manifest.json          # Chrome Extension manifest (V3)
├── content.js             # Main content script - tweet analysis & DOM manipulation
├── popup.html             # Extension popup UI
├── popup.js               # Popup toggle logic and state management
├── styles.css             # Styles for badges and tweet borders
├── generate_icons.py      # Python script to generate PNG icons
├── icons/
│   ├── icon.svg           # Source SVG icon
│   ├── icon16.png         # 16x16 toolbar icon
│   ├── icon48.png         # 48x48 extension icon
│   └── icon128.png        # 128x128 store icon
└── README.md              # User-facing documentation
```

### File Purposes

#### `manifest.json`
- Defines extension metadata, permissions, and configuration
- Manifest Version: 3 (latest standard)
- Permissions: `storage`, `activeTab`
- Host Permissions: `https://x.com/*`, `https://twitter.com/*`
- Content scripts injected at `document_end`

#### `content.js` (207 lines)
The core logic file with clear sections:

1. **Algorithm Section** (lines 1-32)
   - `analyzeTweet(text)`: Modular function for tweet analysis
   - Returns: `{ color, reason, charCount }`
   - Color logic: Red (<50 chars), Yellow (50-150), Green (>150)

2. **Extension State** (lines 34-60)
   - State management via Chrome Storage Sync API
   - Message listener for popup toggle commands
   - Default state: enabled

3. **Tweet Processing** (lines 62-154)
   - `processTweet(tweetElement)`: Processes individual tweets
   - `processExistingTweets()`: Scans page for existing tweets
   - `removeAllColorCoding()`: Cleanup when disabled
   - Uses `data-tweet-color-coded` attribute to prevent reprocessing

4. **MutationObserver** (lines 156-182)
   - Watches for dynamically loaded tweets
   - Monitors `document.body` with `childList` and `subtree` options
   - Checks both direct nodes and nested tweets

5. **Initialization** (lines 184-206)
   - `initExtension()`: Sets up observer and processes existing tweets
   - Handles both DOMContentLoaded and already-loaded states

#### `popup.js` (54 lines)
- Toggle switch event handling
- Chrome Storage Sync API for state persistence
- Message passing to content script
- UI state updates based on enabled/disabled status

#### `popup.html` (200 lines)
- Inline styles (embedded CSS)
- Toggle switch UI component
- Status display
- Color legend showing all three categories
- Self-contained (no external CSS dependencies)

#### `styles.css` (57 lines)
- Badge positioning (absolute, top-right corner)
- Color variants: `.tweet-info-badge-red`, `-yellow`, `-green`
- Hover effects for better visibility
- Smooth transitions for visual polish

#### `generate_icons.py` (122 lines)
- Pure Python PNG generator (no external dependencies)
- Creates icons with color-coded bars (red/yellow/green)
- Generates 16x16, 48x48, and 128x128 sizes
- Blue circular background with horizontal color bars

## Architecture & Design Patterns

### Content Script Architecture

```
┌─────────────────────────────────────┐
│         Page Load / Init            │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│    Load State from Storage          │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│   Process Existing Tweets           │
│   (querySelectorAll)                │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│   Start MutationObserver            │
│   (monitor for new tweets)          │
└─────────────────────────────────────┘
```

### Tweet Processing Flow

```
Tweet Element Detected
      ↓
Check if already processed (data-tweet-color-coded)
      ↓
Extract text content (data-testid="tweetText")
      ↓
analyzeTweet(text) → { color, reason, charCount }
      ↓
Apply border styling + create badge
      ↓
Mark as processed
```

### State Management

- **Storage**: Chrome Storage Sync API (syncs across devices)
- **Default State**: Enabled = true
- **State Flow**: Popup ↔ Storage ↔ Content Script
- **Message Passing**: `chrome.runtime.onMessage` / `chrome.tabs.sendMessage`

## Development Workflow

### Making Changes

1. **Editing the Algorithm**
   - Modify `analyzeTweet()` in `content.js` (lines 10-32)
   - Keep return format: `{ color, reason, charCount }`
   - Available colors: 'red', 'yellow', 'green'
   - Add corresponding CSS in `styles.css` if adding new colors

2. **Styling Changes**
   - Badge styles: `styles.css` (`.tweet-info-badge-*`)
   - Popup styles: Inline in `popup.html`
   - Border colors: Defined in `getColorHex()` in `content.js:106`

3. **Testing Locally**
   ```bash
   # 1. Make changes to code
   # 2. Go to chrome://extensions/
   # 3. Click reload icon on extension
   # 4. Refresh X.com page
   # 5. Check console for errors (F12)
   ```

4. **Generating New Icons**
   ```bash
   python3 generate_icons.py
   # Creates icon16.png, icon48.png, icon128.png in icons/
   ```

### Debugging

- **Console Logs**: Open DevTools on X.com (F12)
- **Initialization**: Look for "X Tweet Length Color Coder: Initialized"
- **Storage State**: `chrome.storage.sync.get(['enabled'], console.log)`
- **Extension Errors**: Check `chrome://extensions/` for error badges

### Key Selectors (X.com DOM)

```javascript
// Tweet container
'article[data-testid="tweet"]'

// Tweet text content
'[data-testid="tweetText"]'

// Already processed marker
'[data-tweet-color-coded]'
```

**IMPORTANT**: X.com frequently changes their DOM structure. If tweets stop being detected:
1. Inspect X.com HTML structure
2. Update selectors in `processTweet()` and `processExistingTweets()`
3. Check both direct matches and `querySelectorAll()` patterns

## Git Workflow

### Branch Strategy
- Development branch: `claude/claude-md-mi415kbwm1hqnanh-018189tU1VwURP4EDdSXMeHN`
- All changes must be committed to this branch
- NEVER push to main without explicit permission

### Commit Guidelines

```bash
# Good commit messages
git commit -m "Update tweet character thresholds to 75/200 chars"
git commit -m "Fix badge positioning on mobile layouts"
git commit -m "Add support for retweet detection"

# Bad commit messages
git commit -m "fix stuff"
git commit -m "update"
```

### Push Protocol

```bash
# Always use the full branch name with -u flag
git push -u origin claude/claude-md-mi415kbwm1hqnanh-018189tU1VwURP4EDdSXMeHN

# If network errors occur, retry up to 4 times with exponential backoff
# 2s, 4s, 8s, 16s
```

## Code Conventions

### JavaScript Style
- Use ES6+ features (const/let, arrow functions, template literals)
- Descriptive function names with JSDoc comments
- Clear section dividers in code (see `content.js` structure)
- No external dependencies (pure vanilla JS)

### Naming Conventions
- Functions: `camelCase` (e.g., `processTweet`, `analyzeTweet`)
- Constants: `camelCase` (e.g., `extensionEnabled`)
- CSS classes: `kebab-case` (e.g., `tweet-info-badge`)
- Data attributes: `data-kebab-case` (e.g., `data-tweet-color-coded`)

### Code Organization
```javascript
// ============================================
// SECTION NAME
// ============================================

// Functions and logic here
```

### Error Handling
- Check for null/undefined before DOM operations
- Use early returns for invalid states
- Log errors to console (visible in DevTools)
- Graceful degradation (extension failure shouldn't break X.com)

## Extension-Specific Best Practices

### Content Script Rules

1. **Avoid Reprocessing**
   - Always check `data-tweet-color-coded` attribute
   - Prevents duplicate borders and badges

2. **Performance**
   - Use `querySelectorAll` sparingly
   - MutationObserver is efficient but can be triggered frequently
   - Minimize DOM reads/writes

3. **Cleanup**
   - Remove all styling when disabled
   - Clear markers to allow re-enabling

4. **CSS Specificity**
   - Use `!important` sparingly (only when necessary)
   - Prefix classes to avoid conflicts with X.com styles

### Chrome API Usage

```javascript
// Storage - Always handle async
chrome.storage.sync.get(['key'], (result) => {
  const value = result.key !== undefined ? result.key : defaultValue;
});

// Message Passing - Always return true if async
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Handle message
  sendResponse({ success: true });
  return true; // Required for async response
});

// Error Handling
if (chrome.runtime.lastError) {
  console.log('Error:', chrome.runtime.lastError.message);
}
```

## Customization Points

### 1. Changing Color Thresholds

Edit `content.js:10-32`:
```javascript
function analyzeTweet(text) {
  const charCount = text.length;

  if (charCount < 75) {        // Changed from 50
    return { color: 'red', reason: `Short (${charCount} chars)`, charCount };
  } else if (charCount <= 200) { // Changed from 150
    return { color: 'yellow', reason: `Medium (${charCount} chars)`, charCount };
  } else {
    return { color: 'green', reason: `Long (${charCount} chars)`, charCount };
  }
}
```

### 2. Adding New Color Categories

**Step 1**: Update `analyzeTweet()`:
```javascript
if (charCount < 30) {
  return { color: 'orange', reason: 'Very Short', charCount };
}
```

**Step 2**: Add color to `getColorHex()` (content.js:106):
```javascript
const colors = {
  red: '#ef4444',
  orange: '#f97316',  // New color
  yellow: '#eab308',
  green: '#22c55e'
};
```

**Step 3**: Add CSS class to `styles.css`:
```css
.tweet-info-badge-orange {
  background-color: rgba(249, 115, 22, 0.9);
}
```

**Step 4**: Update popup legend in `popup.html`.

### 3. Alternative Analysis Algorithms

The `analyzeTweet()` function is designed to be swappable. Examples:

**Sentiment-based** (requires sentiment library):
```javascript
function analyzeTweet(text) {
  const sentiment = analyzeSentiment(text);
  if (sentiment > 0.5) return { color: 'green', reason: 'Positive' };
  if (sentiment < -0.5) return { color: 'red', reason: 'Negative' };
  return { color: 'yellow', reason: 'Neutral' };
}
```

**Emoji density**:
```javascript
function analyzeTweet(text) {
  const emojiCount = (text.match(/\p{Emoji}/gu) || []).length;
  const density = emojiCount / text.length;
  if (density > 0.1) return { color: 'green', reason: 'High emoji' };
  if (density > 0.05) return { color: 'yellow', reason: 'Medium emoji' };
  return { color: 'red', reason: 'Low emoji' };
}
```

**Link detection**:
```javascript
function analyzeTweet(text) {
  const hasLink = /https?:\/\//.test(text);
  const hasMedia = tweetElement.querySelector('[data-testid="tweetPhoto"]');
  if (hasLink && hasMedia) return { color: 'green', reason: 'Rich media' };
  if (hasLink) return { color: 'yellow', reason: 'Has link' };
  return { color: 'red', reason: 'Text only' };
}
```

## Testing Checklist

Before committing changes:

- [ ] Extension loads without errors in `chrome://extensions/`
- [ ] Console shows "Initialized" message on X.com
- [ ] Existing tweets are color-coded on page load
- [ ] New tweets are color-coded as they load (scroll test)
- [ ] Toggle switch works (enable/disable)
- [ ] State persists after page reload
- [ ] Badges display correctly (not cut off)
- [ ] Borders apply to all tweet types (regular, retweets, quotes)
- [ ] No console errors in DevTools
- [ ] Icon displays in Chrome toolbar

### Manual Test Script

1. Install/reload extension at `chrome://extensions/`
2. Navigate to https://x.com
3. Verify existing tweets have colored borders and badges
4. Scroll down to trigger new tweet loading
5. Verify new tweets are automatically color-coded
6. Click extension icon, toggle OFF
7. Verify all color-coding is removed
8. Toggle back ON
9. Verify color-coding is reapplied
10. Refresh page, check state persists

## Common Issues & Solutions

### Issue: Tweets not being detected

**Cause**: X.com changed their DOM structure
**Solution**:
1. Inspect a tweet element in DevTools
2. Check if `article[data-testid="tweet"]` still exists
3. Update selector in `content.js:132` and `content.js:170`

### Issue: Badge overlapping tweet content

**Cause**: CSS positioning conflict
**Solution**:
1. Adjust `top` and `right` values in `styles.css:8-9`
2. Or make badge smaller by reducing `padding` and `font-size`

### Issue: Extension not working after X.com update

**Checklist**:
1. Check console for errors
2. Verify selectors still match DOM
3. Check if X.com added CSP restrictions
4. Test `data-testid` attributes still exist

### Issue: State not persisting

**Cause**: Chrome Storage API failure
**Solution**:
1. Check `chrome.runtime.lastError` in console
2. Verify `storage` permission in manifest.json
3. Test with `chrome.storage.sync.get(null, console.log)`

## Performance Considerations

### Current Performance Profile
- MutationObserver triggers on every DOM change
- `processTweet()` called for each new tweet
- Minimal performance impact due to:
  - Early returns for already-processed tweets
  - Simple character counting (no complex regex)
  - Limited DOM manipulation per tweet

### Optimization Opportunities

If performance becomes an issue:

1. **Debouncing MutationObserver**
   ```javascript
   let timeout;
   const observer = new MutationObserver((mutations) => {
     clearTimeout(timeout);
     timeout = setTimeout(() => processNewTweets(mutations), 100);
   });
   ```

2. **Batch Processing**
   - Collect multiple tweets before processing
   - Single style recalculation instead of per-tweet

3. **RequestIdleCallback**
   ```javascript
   requestIdleCallback(() => processTweet(tweet));
   ```

## Security Considerations

### Current Security Model
- No external network requests
- No eval() or dangerous DOM insertion
- Content Security Policy compliant
- Minimal permissions (storage, activeTab only)

### Safe Practices
- Always sanitize if adding user input
- Never inject inline scripts
- Use `textContent` over `innerHTML` when possible
- Be cautious with `chrome.tabs` API (current use is safe)

## Future Enhancement Ideas

Potential features to consider (not implemented):

1. **Configurable Thresholds**
   - Add options page for user-defined character limits
   - UI in popup for quick threshold adjustment

2. **Multiple Analysis Modes**
   - Character count (current)
   - Sentiment analysis
   - Engagement prediction
   - Reading time estimation

3. **Advanced Filtering**
   - Only color-code tweets from specific accounts
   - Ignore retweets/quotes
   - Filter by language

4. **Export Data**
   - Track color distribution over time
   - Export stats to CSV

5. **Dark Mode Support**
   - Detect X.com theme
   - Adjust badge colors accordingly

## AI Assistant Guidelines

### When Making Changes

1. **Always read files before editing**
   - Don't assume structure from memory
   - Check line numbers in error messages

2. **Test selectors before committing**
   - X.com changes frequently
   - Provide test commands when suggesting changes

3. **Maintain modular architecture**
   - Keep `analyzeTweet()` as single source of truth
   - Don't duplicate logic across files

4. **Update version number**
   - Increment version in `manifest.json`
   - Update footer in `popup.html`

5. **Update documentation**
   - Modify README.md for user-facing changes
   - Update this file (CLAUDE.md) for structural changes

### Communication Style

- Explain selectors when suggesting DOM changes
- Provide line numbers when referencing code
- Include test steps for new features
- Warn about potential X.com compatibility issues

### Code Review Checklist

Before suggesting code:
- [ ] No external dependencies added
- [ ] Chrome API usage is correct (async handling)
- [ ] Error handling is present
- [ ] Code follows existing style conventions
- [ ] Comments explain "why" not "what"
- [ ] Performance impact is minimal
- [ ] Security best practices followed

## Resources

### Chrome Extension Documentation
- Manifest V3: https://developer.chrome.com/docs/extensions/mv3/
- Content Scripts: https://developer.chrome.com/docs/extensions/mv3/content_scripts/
- Storage API: https://developer.chrome.com/docs/extensions/reference/storage/
- Message Passing: https://developer.chrome.com/docs/extensions/mv3/messaging/

### X.com Specifics
- Tweet structure changes frequently - always verify selectors
- MutationObserver is essential for single-page app behavior
- Be aware of infinite scroll performance implications

### Tools
- DevTools (F12): Primary debugging tool
- chrome://extensions/: Extension management and reload
- Chrome Storage Inspector: View extension storage data

---

## Quick Reference

### Key Functions

| Function | Location | Purpose |
|----------|----------|---------|
| `analyzeTweet()` | content.js:10 | Core analysis logic |
| `processTweet()` | content.js:70 | Apply color-coding to single tweet |
| `processExistingTweets()` | content.js:130 | Scan page for existing tweets |
| `removeAllColorCoding()` | content.js:139 | Clean up when disabled |
| `getColorHex()` | content.js:106 | Color name to hex code |
| `createInfoBadge()` | content.js:120 | Create badge DOM element |
| `initExtension()` | content.js:195 | Initialize extension |

### Key Selectors

| Selector | Purpose |
|----------|---------|
| `article[data-testid="tweet"]` | Tweet container |
| `[data-testid="tweetText"]` | Tweet text content |
| `[data-tweet-color-coded]` | Processed marker |

### Color Codes

| Category | Hex | RGB |
|----------|-----|-----|
| Red (Short) | #ef4444 | 239, 68, 68 |
| Yellow (Medium) | #eab308 | 234, 179, 8 |
| Green (Long) | #22c55e | 34, 197, 94 |

---

**Last Updated**: 2025-11-18
**Extension Version**: 1.0.0
**Maintained for**: AI Assistant Code Understanding
