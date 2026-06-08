import { z } from "zod";

const summarizeSchema = z.object({
    content: z
        .string()
        .min(1, "Content is required")
        .max(100000, "Content too large")
});

export { summarizeSchema };