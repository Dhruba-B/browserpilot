import express from "express";
import conversationController from "./conversation.controller.js";

const router = express.Router();

router.post("/", conversationController.createConversation);
router.get("/", conversationController.listConversations);
router.get("/:id", conversationController.getConversation);
router.post("/:id/messages", conversationController.addMessage);

export default router;
