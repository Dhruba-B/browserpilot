import aiService from "./ai.service.js";
import { summarizeSchema } from "./dto/summarize.schema.js";
import { chatSchema } from "./dto/chat.schema.js";
import { z } from "zod";

const handleError = (res, error) => {
    console.error(error);

    if (error instanceof z.ZodError) {
        return res.status(400).json({
            message: "Validation failed",
            errors: error.issues,
        });
    }

    return res.status(error.statusCode || 500).json({
        message:
            error.message ||
            "AI processing failed",
    });
};

class AIController {
    async summarize(req, res) {
        try {
            const validatedData =
                summarizeSchema.parse(
                    req.body
                );

            const result =
                await aiService.summarize(
                    validatedData.content
                );

            return res.json(result);

        } catch (error) {
            return handleError(res, error);
        }
    }



    async chat(req, res) {
        try {
            const validatedData =
                chatSchema.parse(req.body);

            const result =
                await aiService.chat(
                    validatedData
                );

            return res.json(result);

        } catch (error) {
            return handleError(res, error);
        }
    }
}

export default new AIController();
