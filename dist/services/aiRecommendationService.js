"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIRecommendationService = void 0;
const generative_ai_1 = require("@google/generative-ai");
// List of preferred models in order of preference
const PREFERRED_MODELS = [
    "gemini-flash-latest",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro"
];
class AIRecommendationService {
    collection;
    genAI;
    availableModel = null;
    constructor(collection) {
        this.collection = collection;
        const apiKey = process.env.GEMINI_API_KEY || "";
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY environment variable is not set");
        }
        this.genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
    }
    async getRecommendations(request) {
        try {
            // Fetch all smartphones from database
            const allMobiles = await this.collection.find({}).toArray();
            if (allMobiles.length === 0) {
                console.error("AI Recommendation Service: No smartphones found in database");
                throw new Error("No smartphones found in database");
            }
            // Prepare the prompt for Gemini
            const prompt = this.buildPrompt(request, allMobiles);
            // Get or detect available model
            const modelName = await this.getAvailableModel();
            console.log(`AI Recommendation Service: Using model ${modelName}`);
            // Call Gemini API
            const model = this.genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            const response = result.response;
            const text = response.text();
            // Parse the response
            return this.parseResponse(text);
        }
        catch (error) {
            console.error("AI Recommendation Service error:", error);
            if (error instanceof Error) {
                if (error.message.includes("404") || error.message.includes("not found")) {
                    throw new Error("AI model not available. Please try again later.");
                }
                if (error.message.includes("API key")) {
                    throw new Error("Invalid API key configuration.");
                }
                if (error.message.includes("quota")) {
                    throw new Error("API quota exceeded. Please try again later.");
                }
            }
            throw new Error("Failed to generate recommendations. Please try again.");
        }
    }
    async getAvailableModel() {
        // If we already have a working model, use it
        if (this.availableModel) {
            return this.availableModel;
        }
        // Try each preferred model in order
        for (const modelName of PREFERRED_MODELS) {
            try {
                console.log(`AI Recommendation Service: Testing model ${modelName}`);
                const model = this.genAI.getGenerativeModel({ model: modelName });
                // Test the model with a simple request
                await model.generateContent("test");
                console.log(`AI Recommendation Service: Model ${modelName} is available`);
                this.availableModel = modelName;
                return modelName;
            }
            catch (error) {
                console.warn(`AI Recommendation Service: Model ${modelName} is not available:`, error);
                continue;
            }
        }
        throw new Error("No compatible Gemini model is available. Please check your API key and access.");
    }
    buildPrompt(request, mobiles) {
        const mobilesJSON = JSON.stringify(mobiles, null, 2);
        return `You are an expert smartphone recommendation AI. Your task is to analyze user requirements and recommend the best smartphones from the available database.

USER REQUIREMENTS:
- Budget: $${request.budget}
- Preferred Brand: ${request.preferredBrand}
- Primary Use: ${request.primaryUse}
- Battery Importance: ${request.batteryImportance}/10
- Camera Importance: ${request.cameraImportance}/10
- Performance Importance: ${request.performanceImportance}/10
- Storage Requirement: ${request.storageRequirement}
- Preferred Screen Size: ${request.preferredScreenSize}

AVAILABLE SMARTPHONES (JSON):
${mobilesJSON}

INSTRUCTIONS:
1. Analyze the user's requirements carefully, considering budget, brand preference, primary use case, and importance weights for battery, camera, and performance.
2. Compare ALL available smartphones from the provided JSON data.
3. Think step-by-step internally to evaluate each phone against the user's needs.
4. Recommend exactly the TOP 3 smartphones that best match the user's requirements.
5. For each recommended phone, provide a clear, specific reason explaining WHY it's a good match based on the user's criteria.
6. Calculate an overall confidence score (0-100) indicating how well the recommendations match the user's needs.
7. Provide a brief summary of the recommendations.

CRITICAL RULES:
- ONLY recommend phones that exist in the provided JSON database.
- NEVER hallucinate or invent phones that are not in the database.
- Use the exact phone titles and IDs from the database.
- Consider the user's budget constraint strictly.
- Factor in the importance weights (battery, camera, performance) in your analysis.
- If the user has a brand preference, prioritize that brand but still recommend the best options.

RESPONSE FORMAT (JSON only):
{
  "recommendations": [
    {
      "id": "exact_database_id",
      "title": "exact_phone_title_from_database",
      "reason": "specific_reason_why_this_phone_matches_user_needs"
    }
  ],
  "summary": "brief_summary_of_recommendations",
  "confidence": number_between_0_and_100
}

Provide ONLY the JSON response, no additional text.`;
    }
    parseResponse(text) {
        try {
            // Extract JSON from the response (in case there's extra text)
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error("No JSON found in response");
            }
            const parsed = JSON.parse(jsonMatch[0]);
            // Validate the response structure
            if (!parsed.recommendations || !Array.isArray(parsed.recommendations)) {
                throw new Error("Invalid recommendations format");
            }
            if (!parsed.summary || typeof parsed.summary !== "string") {
                throw new Error("Invalid summary format");
            }
            if (typeof parsed.confidence !== "number") {
                throw new Error("Invalid confidence format");
            }
            return parsed;
        }
        catch (error) {
            console.error("Failed to parse AI response:", error);
            throw new Error("Failed to parse AI response. Please try again.");
        }
    }
}
exports.AIRecommendationService = AIRecommendationService;
