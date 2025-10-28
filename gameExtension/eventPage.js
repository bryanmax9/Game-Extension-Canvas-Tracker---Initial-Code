// Background script for Canvas Game Extension
// This script runs in the background and handles extension messaging

// Use browser API for Firefox compatibility
const browserAPI = typeof browser !== "undefined" ? browser : chrome;

// Listen for messages from content scripts or popup
browserAPI.runtime.onMessage.addListener(function (
  request,
  sender,
  sendResponse
) {
  // Handle any future background tasks here if needed
  console.log("Background script received message:", request);

  return true;
});
