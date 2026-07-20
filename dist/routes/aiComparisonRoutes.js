"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAIComparisonRoutes = void 0;
const express_1 = require("express");
const createAIComparisonRoutes = (aiComparisonController) => {
    const router = (0, express_1.Router)();
    // Public route for AI phone comparison
    router.post("/api/ai/compare", aiComparisonController.comparePhones);
    return router;
};
exports.createAIComparisonRoutes = createAIComparisonRoutes;
