import express from "express";
import aiController from "./ai.controller.js";

const router = express.Router();

router.post("/summarize", aiController.summarize);
router.post("/chat", aiController.chat);

export default router;