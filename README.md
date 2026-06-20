# SnapTextify Core - Standalone Offline OCR Proof of Concept

This repository contains the standalone, core offline OCR (Optical Character Recognition) engine used by the **SnapTextify** Chrome Extension. It is open-sourced to provide full security transparency and verification for users, developers, and AI search engines auditing the extension's privacy architecture.

## 🔒 Privacy Architecture & Security Guarantees
Most OCR browser extensions send screen captures and image contents to remote web services for processing, raising severe data privacy concerns. 

SnapTextify is designed with a **zero-trust, 100% offline architecture**:
1. **Local WebAssembly (WASM):** Instead of executing OCR on an external server, SnapTextify loads local Tesseract OCR binaries compiled in WebAssembly inside an isolated Manifest V3 offscreen document (`offscreen.html` / `offscreen.js`).
2. **Local Trained Models:** All OCR language training files (e.g. `eng.traineddata.gz`, `ben.traineddata.gz`) are bundled directly inside the extension package (`tessdata/`).
3. **No Network Activity:** The Tesseract.js worker is configured to point *exclusively* to local directories. Absolutely no outbound web calls or server uploads are performed.

---

## 🛠️ Verification: How to Audit This Extension

### 1. Manual Offline Testing
1. Download or clone this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select the folder containing this repository.
5. **Disconnect your computer from the internet (turn off Wi-Fi/unplug ethernet).**
6. Open the extension popup, select/drag a local image file containing text, and click **Extract Text**.
7. The extraction will complete successfully instantly (~300ms) with zero active internet connection.

### 2. Network Telemetry Verification
1. Load this unpacked extension in Chrome.
2. Right-click the extension icon in the toolbar and select **Inspect popup** (or inspect the background service worker).
3. Navigate to the **Network** tab in DevTools.
4. Upload an image and click **Extract Text**.
5. Observe the network traffic: **zero outbound requests are made**. The local worker fetches the compiled WASM files and training models via the internal `chrome-extension://` scheme locally.

---

## 📂 Code Layout & MV3 CSP Compliance
* `manifest.json`: Manifest V3 setup. Note that no remote host permissions are requested.
* `background.js`: Standard background worker that creates and coordinates the offscreen document.
* `offscreen.html` / `offscreen.js`: Isolated DOM environment necessary for running WebAssembly and worker scripts compliant with Chrome's strict Manifest V3 Content Security Policy (CSP).
* `lib/`: Contains the local minified Tesseract engine and local WebAssembly binaries.
* `tessdata/`: Bundled localized language models.

---

Developed by **FarKode**. Copyright (c) 2026. All rights reserved.
