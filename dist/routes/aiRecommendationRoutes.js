"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAIRecommendationRoutes = void 0;
const express_1 = require("express");
const createAIRecommendationRoutes = (aiController) => {
    const router = (0, express_1.Router)();
    // Public route for AI recommendations
    router.post("/api/ai/recommend", aiController.getRecommendations);
    return router;
};
exports.createAIRecommendationRoutes = createAIRecommendationRoutes;
