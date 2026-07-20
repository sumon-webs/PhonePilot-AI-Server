"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIRecommendationController = void 0;
class AIRecommendationController {
    aiService;
    constructor(aiService) {
        this.aiService = aiService;
    }
    getRecommendations = async (req, res) => {
        try {
            const request = req.body;
            // Validate required fields
            if (!request.budget ||
                !request.preferredBrand ||
                !request.primaryUse ||
                request.batteryImportance === undefined ||
                request.cameraImportance === undefined ||
                request.performanceImportance === undefined ||
                !request.storageRequirement ||
                !request.preferredScreenSize) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required",
                });
            }
            // Validate numeric ranges
            if (request.budget <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Budget must be greater than 0",
                });
            }
            if (request.batteryImportance < 0 ||
                request.batteryImportance > 10 ||
                request.cameraImportance < 0 ||
                request.cameraImportance > 10 ||
                request.performanceImportance < 0 ||
                request.performanceImportance > 10) {
                return res.status(400).json({
                    success: false,
                    message: "Importance values must be between 0 and 10",
                });
            }
            const result = await this.aiService.getRecommendations(request);
            res.status(200).json({
                success: true,
                message: "Recommendations generated successfully",
                data: result,
            });
        }
        catch (error) {
            console.error("AI Recommendation error:", error);
            if (error instanceof Error) {
                if (error.message.includes("No smartphones found")) {
                    return res.status(404).json({
                        success: false,
                        message: "No smartphones found in database",
                    });
                }
                if (error.message.includes("Failed to parse AI response")) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to process AI response. Please try again.",
                    });
                }
                if (error.message.includes("GEMINI_API_KEY")) {
                    return res.status(500).json({
                        success: false,
                        message: "AI service configuration error",
                    });
                }
            }
            res.status(500).json({
                success: false,
                message: "Failed to generate recommendations",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
}
exports.AIRecommendationController = AIRecommendationController;
