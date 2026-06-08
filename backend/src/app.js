import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import aiRoutes from "./modules/ai/ai.routes.js";
import conversationRoutes from "./modules/conversation/conversation.routes.js";

const app = express();

app.use(cors());

app.use(helmet());

app.use(morgan("dev"));

app.use(express.json({
    limit: "10mb"
}));

app.get("/health", (req, res) => {
    res.json({
        status: "ok"
    });
});

app.use("/api/ai", aiRoutes);
app.use("/api/conversations", conversationRoutes);

export default app;
