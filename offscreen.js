/**
 * SnapTextify Core PoC - Offscreen Document Processor
 * Copyright (c) 2026 FarKode. All rights reserved.
 */

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) return;
  
  if (message.target === "offscreen" && message.type === "process-ocr") {
    const { imageData, language } = message;
    
    try {
      console.log(`[Offscreen PoC] Initiating OCR for language: ${language}...`);
      
      const worker = await Tesseract.createWorker(language, 1, {
        workerPath: chrome.runtime.getURL("lib/worker.min.js"),
        corePath: chrome.runtime.getURL("lib/tesseract-core/"),
        langPath: chrome.runtime.getURL("tessdata/"),
        workerBlobURL: false, // Critical: blocks worker blob creation to satisfy Chrome CSP
        logger: (m) => console.log(`[Tesseract Log]`, m)
      });

      const { data: { text } } = await worker.recognize(imageData);
      console.log("[Offscreen PoC] OCR completed successfully!");

      await worker.terminate();

      chrome.runtime.sendMessage({
        type: "ocr-result-response",
        success: true,
        text: text
      });
    } catch (err) {
      console.error("[Offscreen PoC] OCR execution error:", err);
      chrome.runtime.sendMessage({
        type: "ocr-result-response",
        success: false,
        error: err.message || "Failed to extract text."
      });
    }
  }
  return true;
});
