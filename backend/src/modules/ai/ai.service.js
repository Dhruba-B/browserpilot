import ollama from "ollama";
import { env } from "../../config/env.js";
import conversationService from "../conversation/conversation.service.js";

class AIService {
    async summarize(content) {
        const truncatedContent = content.slice(0, 1500);

        const prompt = `
            You are BrowserPilot AI.

            Summarize the following webpage.

            Requirements:
            - concise
            - important points only
            - bullet points
            - max 150 words

            Webpage:

            ${truncatedContent}
            `;

        const response = await ollama.chat({
            model: env.ollama.model,
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        return {
            summary: response.message.content,
        };
    }

    async chat({
        content,
        question,
        conversationId,
        pageUrl,
        pageTitle,
    }) {
        const conversation =
            await conversationService.ensureConversation({
                conversationId,
                pageUrl,
                pageTitle,
            });

        await conversationService.addMessage({
            conversationId: conversation.id,
            role: "user",
            content: question,
        });

        const prompt = `
    You are BrowserPilot AI.
    
    Use ONLY the provided webpage content.
    
    Webpage:
    ${content.slice(0, 15000)}
    
    Question:
    ${question}
    `;

        const response = await ollama.chat({
            model: env.ollama.model,
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const answer = response.message.content;

        await conversationService.addMessage({
            conversationId: conversation.id,
            role: "assistant",
            content: answer,
        });

        return {
            conversationId: conversation.id,
            answer,
        };
    }
}

const aiService = new AIService();

export default aiService;
