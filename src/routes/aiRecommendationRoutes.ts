import { Router } from "express";
import { AIRecommendationController } from "../controllers/aiRecommendationController";

export const createAIRecommendationRoutes = (aiController: AIRecommendationController) => {
  const router = Router();

  // Public route for AI recommendations
  router.post("/api/ai/recommend", aiController.getRecommendations);

  return router;
};
