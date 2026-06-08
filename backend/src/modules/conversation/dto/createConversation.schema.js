import { z } from "zod";

export const createConversationSchema = z.object({
    pageUrl: z.string().min(1, "Page URL is required"),
    pageTitle: z.string().optional().nullable(),
});
