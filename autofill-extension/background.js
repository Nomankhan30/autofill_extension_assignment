//Background service worker for the extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('PTC Eightfold AI Autofill Extension installed');
});

//Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'log') {
    console.log('[Autofill]', message.text);
  }
  return true;
});