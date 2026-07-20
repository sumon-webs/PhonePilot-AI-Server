"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIComparisonController = void 0;
class AIComparisonController {
    aiComparisonService;
    constructor(aiComparisonService) {
        this.aiComparisonService = aiComparisonService;
    }
    comparePhones = async (req, res) => {
        try {
            const request = req.body;
            // Validate required fields
            if (!request.phone1Id || typeof request.phone1Id !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "phone1Id is required and must be a string",
                });
            }
            if (!request.phone2Id || typeof request.phone2Id !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "phone2Id is required and must be a string",
                });
            }
            // Check for same phone
            if (request.phone1Id === request.phone2Id) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot compare the same phone with itself",
                });
            }
            const result = await this.aiComparisonService.comparePhones(request);
            res.status(200).json({
                success: true,
                message: "Comparison generated successfully",
                data: result,
            });
        }
        catch (error) {
            if (error instanceof Error) {
                // Phone not found errors
                if (error.message.includes("Phone with ID") && error.message.includes("not found")) {
                    return res.status(404).json({
                        success: false,
                        message: error.message,
                    });
                }
                // Quota exceeded (429)
                if (error.message.includes("API quota exceeded")) {
                    return res.status(429).json({
                        success: false,
                        message: "API quota exceeded. Please try again later.",
                    });
                }
                // Invalid API key (500 - server config error)
                if (error.message.includes("Invalid API key")) {
                    return res.status(500).json({
                        success: false,
                        message: "AI service configuration error: Invalid API key",
                    });
                }
                // Model not available (503 - service unavailable)
                if (error.message.includes("AI model not available")) {
                    return res.status(503).json({
                        success: false,
                        message: "AI service temporarily unavailable. Please try again later.",
                    });
                }
                // Network errors (503)
                if (error.message.includes("Network error")) {
                    return res.status(503).json({
                        success: false,
                        message: "Network error. Please check your connection.",
                    });
                }
                // Parse errors (500)
                if (error.message.includes("Failed to parse AI response")) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to process AI response. Please try again.",
                    });
                }
            }
            // Generic error
            res.status(500).json({
                success: false,
                message: "Failed to generate comparison",
                error: error instanceof Error ? error.message : String(error),
            });
        }
    };
}
exports.AIComparisonController = AIComparisonController;
