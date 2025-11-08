// DOM elements
const toggleSwitch = document.getElementById('toggleSwitch');
const statusDiv = document.getElementById('status');

// Load current state
chrome.storage.sync.get(['enabled'], (result) => {
  const enabled = result.enabled !== false; // Default to true
  updateUI(enabled);
});

// Toggle click handler
toggleSwitch.addEventListener('click', () => {
  chrome.storage.sync.get(['enabled'], (result) => {
    const currentState = result.enabled !== false;
    const newState = !currentState;

    // Save new state
    chrome.storage.sync.set({ enabled: newState }, () => {
      updateUI(newState);

      // Send message to content script
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'toggle',
            enabled: newState
          }, (response) => {
            if (chrome.runtime.lastError) {
              // Tab might not have content script loaded
              console.log('Content script not available:', chrome.runtime.lastError.message);
            }
          });
        }
      });
    });
  });
});

/**
 * Update UI based on enabled state
 * @param {boolean} enabled - Whether extension is enabled
 */
function updateUI(enabled) {
  if (enabled) {
    toggleSwitch.classList.add('active');
    statusDiv.className = 'status enabled';
    statusDiv.innerHTML = 'Extension is <strong>ENABLED</strong>';
  } else {
    toggleSwitch.classList.remove('active');
    statusDiv.className = 'status disabled';
    statusDiv.innerHTML = 'Extension is <strong>DISABLED</strong>';
  }
}
