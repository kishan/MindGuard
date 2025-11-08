// ============================================
// ALGORITHM - Easy to swap/modify
// ============================================

/**
 * Analyzes a tweet and returns color coding information
 * @param {string} text - The tweet text content
 * @returns {Object} { color: string, reason: string, charCount: number }
 */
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

// ============================================
// EXTENSION STATE
// ============================================

let extensionEnabled = true;

// Load initial state from storage
chrome.storage.sync.get(['enabled'], (result) => {
  extensionEnabled = result.enabled !== false; // Default to true
  if (extensionEnabled) {
    processExistingTweets();
  }
});

// Listen for toggle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggle') {
    extensionEnabled = message.enabled;
    if (extensionEnabled) {
      processExistingTweets();
    } else {
      removeAllColorCoding();
    }
    sendResponse({ success: true });
  }
  return true;
});

// ============================================
// TWEET PROCESSING
// ============================================

/**
 * Process a single tweet element
 * @param {Element} tweetElement - The tweet container element
 */
function processTweet(tweetElement) {
  if (!extensionEnabled) return;

  // Check if already processed
  if (tweetElement.hasAttribute('data-tweet-color-coded')) {
    return;
  }

  // Mark as processed
  tweetElement.setAttribute('data-tweet-color-coded', 'true');

  // Find tweet text - X.com uses various selectors
  const textElement = tweetElement.querySelector('[data-testid="tweetText"]');
  if (!textElement) return;

  const tweetText = textElement.textContent || textElement.innerText || '';

  // Analyze tweet
  const analysis = analyzeTweet(tweetText);

  // Apply color border
  tweetElement.classList.add('tweet-color-coded');
  tweetElement.style.border = `3px solid ${getColorHex(analysis.color)}`;
  tweetElement.style.borderRadius = '16px';
  tweetElement.style.position = 'relative';

  // Create and add info badge
  const badge = createInfoBadge(analysis);
  tweetElement.appendChild(badge);
}

/**
 * Get hex color code from color name
 * @param {string} colorName - Color name (red, yellow, green)
 * @returns {string} Hex color code
 */
function getColorHex(colorName) {
  const colors = {
    red: '#ef4444',
    yellow: '#eab308',
    green: '#22c55e'
  };
  return colors[colorName] || '#gray';
}

/**
 * Create an info badge element
 * @param {Object} analysis - Analysis result from analyzeTweet
 * @returns {Element} Badge element
 */
function createInfoBadge(analysis) {
  const badge = document.createElement('div');
  badge.className = `tweet-info-badge tweet-info-badge-${analysis.color}`;
  badge.textContent = analysis.reason;
  return badge;
}

/**
 * Process all existing tweets on the page
 */
function processExistingTweets() {
  // X.com tweet selectors - tweets are typically in article elements
  const tweets = document.querySelectorAll('article[data-testid="tweet"]');
  tweets.forEach(tweet => processTweet(tweet));
}

/**
 * Remove all color coding from tweets
 */
function removeAllColorCoding() {
  const tweets = document.querySelectorAll('[data-tweet-color-coded]');
  tweets.forEach(tweet => {
    tweet.removeAttribute('data-tweet-color-coded');
    tweet.classList.remove('tweet-color-coded');
    tweet.style.border = '';
    tweet.style.borderRadius = '';
    tweet.style.position = '';

    // Remove badge
    const badge = tweet.querySelector('.tweet-info-badge');
    if (badge) {
      badge.remove();
    }
  });
}

// ============================================
// MUTATION OBSERVER - Real-time detection
// ============================================

/**
 * Observer for detecting new tweets as they load
 */
const observer = new MutationObserver((mutations) => {
  if (!extensionEnabled) return;

  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      // Check if the node itself is a tweet
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.matches && node.matches('article[data-testid="tweet"]')) {
          processTweet(node);
        }

        // Check for tweets within the added node
        if (node.querySelectorAll) {
          const tweets = node.querySelectorAll('article[data-testid="tweet"]');
          tweets.forEach(tweet => processTweet(tweet));
        }
      }
    });
  });
});

// ============================================
// INITIALIZATION
// ============================================

// Start observing when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExtension);
} else {
  initExtension();
}

function initExtension() {
  // Process existing tweets
  processExistingTweets();

  // Start observing for new tweets
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  console.log('X Tweet Length Color Coder: Initialized');
}
