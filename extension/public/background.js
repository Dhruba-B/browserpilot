/* global chrome */

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "GET_CURRENT_PAGE_CONTENT") {
        chrome.tabs.query(
            {
                active: true,
                currentWindow: true,
            },
            async (tabs) => {
                const activeTab = tabs[0];

                if (!activeTab?.id) {
                    sendResponse({
                        error: "No active tab",
                    });

                    return;
                }

                chrome.tabs.sendMessage(
                    activeTab.id,
                    {
                        type: "GET_PAGE_CONTENT",
                    },
                    async (response) => {
                        if (chrome.runtime.lastError) {
                            sendResponse({
                                error: chrome.runtime.lastError.message,
                            });

                            return;
                        }

                        try {
                            const apiResponse = await fetch(
                                "http://localhost:5000/api/ai/summarize",
                                {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                        content: response.content,
                                    }),
                                },
                            );

                            const data = await apiResponse.json();

                            if (!apiResponse.ok) {
                                sendResponse({
                                    error: data?.message || "Failed to summarize page",
                                });

                                return;
                            }

                            sendResponse(data);
                        } catch (error) {
                            sendResponse({
                                error: error.message,
                            });
                        }
                    },
                );
            },
        );

        return true;
    }

    if (message.type === "CHAT_WITH_PAGE") {
        const question = message.question;
        const conversationId = message.conversationId;

        chrome.tabs.query(
            {
                active: true,
                currentWindow: true,
            },
            (tabs) => {
                const activeTab = tabs[0];

                if (!activeTab?.id) {
                    sendResponse({
                        error: "No active tab",
                    });

                    return;
                }

                chrome.tabs.sendMessage(
                    activeTab.id,
                    {
                        type: "GET_PAGE_CONTENT",
                    },
                    async (response) => {
                        if (chrome.runtime.lastError) {
                            sendResponse({
                                error: chrome.runtime.lastError.message,
                            });

                            return;
                        }

                        if (response?.error || !response?.content) {
                            sendResponse({
                                error: response?.error || "No page content found",
                            });

                            return;
                        }

                        try {
                            const chatPayload = {
                                question,
                                content: response.content,
                                pageUrl: activeTab.url,
                                pageTitle: activeTab.title,
                            };

                            if (conversationId) {
                                chatPayload.conversationId = conversationId;
                            }

                            const apiResponse = await fetch(
                                "http://localhost:5000/api/ai/chat",
                                {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify(chatPayload),
                                },
                            );

                            const data = await apiResponse.json();

                            if (!apiResponse.ok) {
                                sendResponse({
                                    error: data?.message || "Failed to chat with page",
                                });

                                return;
                            }

                            sendResponse(data);
                        } catch (error) {
                            sendResponse({
                                error: error.message,
                            });
                        }
                    },
                );
            },
        );

        return true;
    }

});
