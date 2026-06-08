import { z } from "zod";

export const chatSchema = z.object({
    question: z.string().min(1),
    content: z.string().min(1),
    conversationId: z.uuid().optional().nullable(),
    pageUrl: z.string().min(1).optional(),
    pageTitle: z.string().optional().nullable(),
});
