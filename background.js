/**
 * SnapTextify Core PoC - Background Service Worker
 * Copyright (c) 2026 FarKode. All rights reserved.
 */

// Manage offscreen document creation
async function ensureOffscreenDocument() {
  if (await chrome.offscreen.hasDocument()) return;
  
  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['DOM_PARSER'],
    justification: 'Running Tesseract.js local WebAssembly OCR engine.'
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'process-ocr-request') {
    (async () => {
      try {
        await ensureOffscreenDocument();
        
        // Forward message to offscreen document
        const responsePromise = new Promise((resolve) => {
          const listener = (msg) => {
            if (msg.type === 'ocr-result-response') {
              chrome.runtime.onMessage.removeListener(listener);
              resolve(msg);
            }
          };
          chrome.runtime.onMessage.addListener(listener);
        });

        chrome.runtime.sendMessage({
          target: 'offscreen',
          type: 'process-ocr',
          imageData: message.imageData,
          language: message.language || 'eng'
        });

        const result = await responsePromise;
        sendResponse(result);
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true; // Keep message channel open for async sendResponse
  }
});
