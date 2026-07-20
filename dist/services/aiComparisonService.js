"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIComparisonService = void 0;
const mongodb_1 = require("mongodb");
const genai_1 = require("@google/genai");
// Use the latest stable Gemini model recommended by Google
// Based on https://ai.google.dev/gemini-api/docs/models
// gemini-3.5-flash is GA and the model behind gemini-flash-latest
const DEFAULT_MODEL = "gemini-3.5-flash";
class AIComparisonService {
    collection;
    genAI;
    modelName;
    constructor(collection) {
        this.collection = collection;
        const apiKey = process.env.GEMINI_API_KEY || "";
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY environment variable is not set");
        }
        this.genAI = new genai_1.GoogleGenAI({ apiKey });
        this.modelName = DEFAULT_MODEL;
        console.log("AI Comparison: API key loaded");
    }
    async comparePhones(request) {
        try {
            // Validate phone IDs
            if (request.phone1Id === request.phone2Id) {
                throw new Error("Cannot compare the same phone with itself");
            }
            // Fetch both phones from database
            const phone1 = await this.collection.findOne({ _id: new mongodb_1.ObjectId(request.phone1Id) });
            const phone2 = await this.collection.findOne({ _id: new mongodb_1.ObjectId(request.phone2Id) });
            if (!phone1) {
                throw new Error(`Phone with ID ${request.phone1Id} not found`);
            }
            if (!phone2) {
                throw new Error(`Phone with ID ${request.phone2Id} not found`);
            }
            // Prepare the prompt for Gemini
            const prompt = this.buildComparisonPrompt(phone1, phone2);
            console.log(`AI Comparison: Model=${this.modelName}`);
            // Call Gemini API
            const response = await this.genAI.models.generateContent({
                model: this.modelName,
                contents: prompt,
            });
            const text = response.text || "";
            // Parse the response
            return this.parseResponse(text);
        }
        catch (error) {
            throw this.handleError(error);
        }
    }
    handleError(error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        let userMessage = "Failed to generate comparison. Please try again.";
        let errorType = "UnknownError";
        // Try to parse JSON error from new SDK format
        try {
            const jsonMatch = errorMessage.match(/\{[^}]*"error"[^}]*\}/);
            if (jsonMatch) {
                const errorObj = JSON.parse(jsonMatch[0]);
                if (errorObj.error) {
                    const status = errorObj.error.code;
                    // Parse based on extracted status code
                    if (status === 429) {
                        errorType = "QuotaExceeded";
                        userMessage = errorObj.error.message || "API quota exceeded. Please try again later.";
                    }
                    else if (status === 403 || status === 401) {
                        errorType = "InvalidAPIKey";
                        userMessage = errorObj.error.message || "Invalid API key configuration.";
                    }
                    else if (status === 404) {
                        errorType = "ModelNotFound";
                        userMessage = errorObj.error.message || "AI model not available. Please try again later.";
                    }
                    else if (status === 503) {
                        errorType = "ServiceUnavailable";
                        userMessage = errorObj.error.message || "AI service temporarily unavailable. Please try again later.";
                    }
                    else if (status === 500) {
                        errorType = "InternalServerError";
                        userMessage = errorObj.error.message || "AI service internal error. Please try again later.";
                    }
                }
            }
        }
        catch (e) {
            // JSON parsing failed, fall back to string matching
        }
        // Fallback string matching if JSON parsing didn't set error type
        if (errorType === "UnknownError") {
            if (errorMessage.includes("429") || errorMessage.includes("quota")) {
                errorType = "QuotaExceeded";
                userMessage = "API quota exceeded. Please try again later.";
            }
            else if (errorMessage.includes("403") || errorMessage.includes("401") || errorMessage.includes("API key") || errorMessage.includes("authentication")) {
                errorType = "InvalidAPIKey";
                userMessage = "Invalid API key configuration.";
            }
            else if (errorMessage.includes("404") || errorMessage.includes("not found") || errorMessage.includes("not supported")) {
                errorType = "ModelNotFound";
                userMessage = "AI model not available. Please try again later.";
            }
            else if (errorMessage.includes("high demand") || errorMessage.includes("unavailable")) {
                errorType = "ServiceUnavailable";
                userMessage = "AI service is currently experiencing high demand. Please try again later.";
            }
            else if (errorMessage.includes("network") || errorMessage.includes("ECONNREFUSED")) {
                errorType = "NetworkError";
                userMessage = "Network error. Please check your connection.";
            }
        }
        console.log(`AI Comparison: Error=${errorType}`);
        return new Error(userMessage);
    }
    buildComparisonPrompt(phone1, phone2) {
        const phone1JSON = JSON.stringify(phone1, null, 2);
        const phone2JSON = JSON.stringify(phone2, null, 2);
        return `You are an expert smartphone comparison AI. Your task is to compare two specific smartphones in detail.

PHONE 1:
${phone1JSON}

PHONE 2:
${phone2JSON}

INSTRUCTIONS:
1. Compare ONLY the two phones provided above.
2. NEVER hallucinate or invent specifications that are not in the provided data.
3. Analyze each category thoroughly: Design, Display, Performance, Gaming, Camera, Battery, Charging, Software, Value for Money.
4. Provide balanced reasoning for each comparison category.
5. Mention strengths and weaknesses of each phone in every category.
6. Recommend which user should buy each phone based on their needs.
7. Determine an overall winner based on the comparison.
8. Provide a summary of the comparison.
9. List pros and cons for each phone.
10. Suggest which user type (e.g., Gamers, Photographers, Business users, Students) should buy which phone.

CRITICAL RULES:
- ONLY compare the two phones provided in the JSON data.
- NEVER invent phones or specifications that are not in the database.
- Use the exact phone titles from the database.
- If information is unavailable in the database, say so honestly.
- Provide detailed explanations for every category.
- Be objective and fair in your comparison.

RESPONSE FORMAT (JSON only):
{
  "winner": "exact_phone_title_from_database",
  "overallWinner": "exact_phone_title_from_database",
  "comparison": {
    "Design": "detailed_comparison_explanation",
    "Display": "detailed_comparison_explanation",
    "Performance": "detailed_comparison_explanation",
    "Gaming": "detailed_comparison_explanation",
    "Camera": "detailed_comparison_explanation",
    "Battery": "detailed_comparison_explanation",
    "Charging": "detailed_comparison_explanation",
    "Software": "detailed_comparison_explanation",
    "ValueForMoney": "detailed_comparison_explanation"
  },
  "pros": [
    "pro_1",
    "pro_2",
    "pro_3"
  ],
  "cons": [
    "con_1",
    "con_2",
    "con_3"
  ],
  "summary": "brief_summary_of_the_comparison",
  "recommendedFor": "Gamers"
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
            if (!parsed.winner || typeof parsed.winner !== "string") {
                throw new Error("Invalid winner format");
            }
            if (!parsed.overallWinner || typeof parsed.overallWinner !== "string") {
                throw new Error("Invalid overallWinner format");
            }
            if (!parsed.comparison || typeof parsed.comparison !== "object") {
                throw new Error("Invalid comparison format");
            }
            const requiredCategories = ["Design", "Display", "Performance", "Gaming", "Camera", "Battery", "Charging", "Software", "ValueForMoney"];
            for (const category of requiredCategories) {
                if (!parsed.comparison[category] || typeof parsed.comparison[category] !== "string") {
                    throw new Error(`Invalid comparison format for ${category}`);
                }
            }
            if (!parsed.pros || !Array.isArray(parsed.pros)) {
                throw new Error("Invalid pros format");
            }
            if (!parsed.cons || !Array.isArray(parsed.cons)) {
                throw new Error("Invalid cons format");
            }
            if (!parsed.summary || typeof parsed.summary !== "string") {
                throw new Error("Invalid summary format");
            }
            if (!parsed.recommendedFor || typeof parsed.recommendedFor !== "string") {
                throw new Error("Invalid recommendedFor format");
            }
            return parsed;
        }
        catch (error) {
            console.error("Failed to parse AI response:", error);
            throw new Error("Failed to parse AI response. Please try again.");
        }
    }
}
exports.AIComparisonService = AIComparisonService;
