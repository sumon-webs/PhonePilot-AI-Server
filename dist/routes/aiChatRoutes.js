"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAIChatRoutes = void 0;
const express_1 = require("express");
const createAIChatRoutes = (aiChatController) => {
    const router = (0, express_1.Router)();
    // Public route for AI chat
    router.post("/api/ai/chat", aiChatController.chat);
    return router;
};
exports.createAIChatRoutes = createAIChatRoutes;
