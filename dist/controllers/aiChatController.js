"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIChatController = void 0;
class AIChatController {
    aiChatService;
    constructor(aiChatService) {
        this.aiChatService = aiChatService;
    }
    chat = async (req, res) => {
        try {
            const request = req.body;
            // Validate required fields
            if (!request.message || typeof request.message !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Message is required and must be a string",
                });
            }
            if (!request.history || !Array.isArray(request.history)) {
                return res.status(400).json({
                    success: false,
                    message: "History is required and must be an array",
                });
            }
            // Validate history format
            for (const msg of request.history) {
                if (!msg.role || !["user", "assistant"].includes(msg.role)) {
                    return res.status(400).json({
                        success: false,
                        message: "Each history message must have a valid role (user or assistant)",
                    });
                }
                if (!msg.content || typeof msg.content !== "string") {
                    return res.status(400).json({
                        success: false,
                        message: "Each history message must have a content string",
                    });
                }
            }
            // Check for empty message
            if (request.message.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Message cannot be empty",
                });
            }
            const result = await this.aiChatService.chat(request);
            res.status(200).json({
                success: true,
                message: "Response generated successfully",
                data: result,
            });
        }
        catch (error) {
            console.error("AI Chat error:", error);
            if (error instanceof Error) {
                if (error.message.includes("No smartphones found")) {
                    return res.status(404).json({
                        success: false,
                        message: "No smartphones found in database",
                    });
                }
                if (error.message.includes("AI model not available")) {
                    return res.status(503).json({
                        success: false,
                        message: "AI service temporarily unavailable. Please try again later.",
                    });
                }
                if (error.message.includes("Invalid API key")) {
                    return res.status(500).json({
                        success: false,
                        message: "AI service configuration error",
                    });
                }
                if (error.message.includes("API quota exceeded")) {
                    return res.status(429).json({
                        success: false,
                        message: "API quota exceeded. Please try again later.",
                    });
                }
            }
            res.status(500).json({
                success: false,
                message: "Failed to generate response",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
}
exports.AIChatController = AIChatController;
