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
                    error: {
                        type: "ValidationError",
                        message: "Message is required and must be a string",
                    },
                });
            }
            if (!request.history || !Array.isArray(request.history)) {
                return res.status(400).json({
                    success: false,
                    error: {
                        type: "ValidationError",
                        message: "History is required and must be an array",
                    },
                });
            }
            // Validate history format
            for (const msg of request.history) {
                if (!msg.role || !["user", "assistant"].includes(msg.role)) {
                    return res.status(400).json({
                        success: false,
                        error: {
                            type: "ValidationError",
                            message: "Each history message must have a valid role (user or assistant)",
                        },
                    });
                }
                if (!msg.content || typeof msg.content !== "string") {
                    return res.status(400).json({
                        success: false,
                        error: {
                            type: "ValidationError",
                            message: "Each history message must have a content string",
                        },
                    });
                }
            }
            // Check for empty message
            if (request.message.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    error: {
                        type: "ValidationError",
                        message: "Message cannot be empty",
                    },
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
            // Handle structured AI errors
            if (error && typeof error === "object" && "type" in error) {
                const aiError = error;
                let httpStatus = 500;
                // Map error types to HTTP status codes
                switch (aiError.type) {
                    case "InvalidAPIKey":
                        httpStatus = 500;
                        break;
                    case "QuotaExceeded":
                        httpStatus = 429;
                        break;
                    case "ModelNotFound":
                    case "ResponseError":
                        httpStatus = 503;
                        break;
                    case "RequestInputError":
                    case "InvalidRequest":
                        httpStatus = 400;
                        break;
                    case "NetworkError":
                    case "TimeoutError":
                    case "AbortError":
                        httpStatus = 503;
                        break;
                    case "InternalServerError":
                        httpStatus = aiError.status || 500;
                        break;
                    default:
                        httpStatus = 500;
                }
                return res.status(httpStatus).json({
                    success: false,
                    error: {
                        type: aiError.type,
                        status: aiError.status,
                        statusText: aiError.statusText,
                        message: aiError.message,
                        details: aiError.details,
                        model: aiError.model,
                    },
                });
            }
            // Handle non-AI errors (e.g., database errors)
            if (error instanceof Error) {
                if (error.message.includes("No smartphones found")) {
                    return res.status(404).json({
                        success: false,
                        error: {
                            type: "DatabaseError",
                            message: "No smartphones found in database",
                        },
                    });
                }
                if (error.message.includes("GEMINI_API_KEY environment variable is not set")) {
                    return res.status(500).json({
                        success: false,
                        error: {
                            type: "ConfigurationError",
                            message: "AI service configuration error: API key not set",
                        },
                    });
                }
            }
            // Fallback for unknown errors
            res.status(500).json({
                success: false,
                error: {
                    type: "UnknownError",
                    message: "Failed to generate response",
                    details: error instanceof Error ? error.message : String(error),
                },
            });
        }
    };
}
exports.AIChatController = AIChatController;
