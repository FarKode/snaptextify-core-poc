/**
 * SnapTextify Core PoC - Popup Interaction Script
 * Copyright (c) 2026 FarKode. All rights reserved.
 */

document.addEventListener('DOMContentLoaded', () => {
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const previewContainer = document.getElementById('preview-container');
  const imagePreview = document.getElementById('image-preview');
  const btnProcess = document.getElementById('btn-process');
  const statusText = document.getElementById('status-text');
  const resultContainer = document.getElementById('result-container');
  const resultText = document.getElementById('result-text');
  const langSelect = document.getElementById('lang-select');

  let imageDataUrl = null;

  // Trigger file selection on dropzone click
  dropzone.addEventListener('click', () => fileInput.click());

  // Handle file selection
  fileInput.addEventListener('change', handleFileSelect);

  // Drag and drop event handlers
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#2563eb';
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.style.borderColor = '#3f3f46';
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#3f3f46';
    if (e.dataTransfer.files.length > 0) {
      fileInput.files = e.dataTransfer.files;
      handleFileSelect();
    }
  });

  function handleFileSelect() {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      imageDataUrl = e.target.result;
      imagePreview.src = imageDataUrl;
      previewContainer.style.display = 'block';
      btnProcess.disabled = false;
      statusText.textContent = 'Image loaded. Ready for offline OCR.';
      resultContainer.style.display = 'none';
    };
    reader.readAsDataURL(file);
  }

  // Trigger OCR processing via background service worker
  btnProcess.addEventListener('click', async () => {
    if (!imageDataUrl) return;

    btnProcess.disabled = true;
    statusText.textContent = 'Initializing local WASM worker...';
    resultContainer.style.display = 'none';

    const selectedLang = langSelect.value;

    chrome.runtime.sendMessage({
      type: 'process-ocr-request',
      imageData: imageDataUrl,
      language: selectedLang
    }, (response) => {
      btnProcess.disabled = false;
      if (!response) {
        statusText.textContent = 'Error: No response from background service worker.';
        return;
      }
      if (response.success) {
        statusText.textContent = 'Extraction complete!';
        resultText.value = response.text || '(No text found in region)';
        resultContainer.style.display = 'block';
      } else {
        statusText.textContent = `OCR Failed: ${response.error}`;
      }
    });
  });
});
