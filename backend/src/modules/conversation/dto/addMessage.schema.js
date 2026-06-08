import { z } from "zod";

export const messageRoleSchema = z.enum([
    "user",
    "assistant",
    "system",
    "tool",
]);

export const addMessageSchema = z.object({
    role: messageRoleSchema,
    content: z.string().min(1, "Message content is required"),
});
