import { z } from "zod";
import conversationService from "./conversation.service.js";
import { createConversationSchema } from "./dto/createConversation.schema.js";
import { addMessageSchema } from "./dto/addMessage.schema.js";

const conversationIdParamsSchema = z.object({
    id: z.uuid("Conversation ID must be a valid UUID"),
});

const handleError = (res, error) => {
    console.error(error);

    if (error instanceof z.ZodError) {
        return res.status(400).json({
            message: "Validation failed",
            errors: error.issues,
        });
    }

    return res.status(error.statusCode || 500).json({
        message: error.message || "Conversation request failed",
    });
};

class ConversationController {
    async createConversation(req, res) {
        try {
            const validatedData = createConversationSchema.parse(req.body);

            const conversation =
                await conversationService.createConversation(validatedData);

            return res.status(201).json({
                conversationId: conversation.id,
            });
        } catch (error) {
            return handleError(res, error);
        }
    }

    async getConversation(req, res) {
        try {
            const { id } = conversationIdParamsSchema.parse(req.params);

            const conversation =
                await conversationService.getConversation(id);

            return res.json(conversation);
        } catch (error) {
            return handleError(res, error);
        }
    }

    async listConversations(req, res) {
        try {
            const conversations =
                await conversationService.listConversations();

            return res.json(
                conversations.map((conversation) => ({
                    id: conversation.id,
                    pageTitle: conversation.pageTitle,
                    createdAt: conversation.createdAt,
                })),
            );
        } catch (error) {
            return handleError(res, error);
        }
    }

    async addMessage(req, res) {
        try {
            const { id } = conversationIdParamsSchema.parse(req.params);
            const validatedData = addMessageSchema.parse(req.body);

            const message = await conversationService.addMessage({
                conversationId: id,
                ...validatedData,
            });

            return res.status(201).json(message);
        } catch (error) {
            return handleError(res, error);
        }
    }
}

export default new ConversationController();
