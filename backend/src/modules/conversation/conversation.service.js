import conversationRepository from "./conversation.repository.js";

class ConversationService {
    async createConversation({ pageUrl, pageTitle }) {
        return conversationRepository.createConversation({
            pageUrl,
            pageTitle,
        });
    }

    async listConversations() {
        return conversationRepository.listConversations();
    }

    async getConversation(id) {
        const conversation =
            await conversationRepository.findConversationById(id);

        if (!conversation) {
            const error = new Error("Conversation not found");
            error.statusCode = 404;
            throw error;
        }

        const messages =
            await conversationRepository.listMessagesByConversationId(id);

        return {
            ...conversation,
            messages,
        };
    }

    async addMessage({ conversationId, role, content }) {
        const conversation =
            await conversationRepository.findConversationById(conversationId);

        if (!conversation) {
            const error = new Error("Conversation not found");
            error.statusCode = 404;
            throw error;
        }

        return conversationRepository.addMessage({
            conversationId,
            role,
            content,
        });
    }

    async ensureConversation({
        conversationId,
        pageUrl = "about:blank",
        pageTitle,
    }) {
        if (conversationId) {
            const conversation =
                await conversationRepository.findConversationById(
                    conversationId,
                );

            if (!conversation) {
                const error = new Error("Conversation not found");
                error.statusCode = 404;
                throw error;
            }

            return conversation;
        }

        return this.createConversation({
            pageUrl,
            pageTitle,
        });
    }
}

export default new ConversationService();
