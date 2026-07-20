import { Router } from "express";
import { AIComparisonController } from "../controllers/aiComparisonController";

export const createAIComparisonRoutes = (aiComparisonController: AIComparisonController) => {
  const router = Router();

  // Public route for AI phone comparison
  router.post("/api/ai/compare", aiComparisonController.comparePhones);

  return router;
};
