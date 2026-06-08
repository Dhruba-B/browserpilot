/* global chrome */

console.log("BrowserPilot content script loaded");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("MESSAGE RECEIVED", message);

    if (message.type === "GET_PAGE_CONTENT") {
        console.log("SENDING RESPONSE");
        sendResponse({
            content: document.body.innerText
        });
    }

    return true; // keep message channel open for async response
});
