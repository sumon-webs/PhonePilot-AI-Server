import { Router } from "express";
import { AIChatController } from "../controllers/aiChatController";

export const createAIChatRoutes = (aiChatController: AIChatController) => {
  const router = Router();

  // Public route for AI chat
  router.post("/api/ai/chat", aiChatController.chat);

  return router;
};
