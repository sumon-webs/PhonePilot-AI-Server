"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIChatService = void 0;
const generative_ai_1 = require("@google/generative-ai");
class AIChatService {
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
    async chat(request) {
        try {
            // Fetch all smartphones from database
            const allMobiles = await this.collection.find({}).toArray();
            if (allMobiles.length === 0) {
                console.error("AI Chat Service: No smartphones found in database");
                throw new Error("No smartphones found in database");
            }
            // Build the prompt with conversation history and phone data
            const prompt = this.buildChatPrompt(request, allMobiles);
            // Get or detect available model
            const modelName = await this.getAvailableModel();
            console.log(`AI Chat Service: Using model ${modelName}`);
            // Call Gemini API
            const model = this.genAI.getGenerativeModel({ model: modelName });
            // Start a chat session with history
            const chat = model.startChat({
                history: this.convertHistoryToGeminiFormat(request.history),
            });
            const result = await chat.sendMessage(request.message);
            const response = result.response;
            const text = response.text();
            return { response: text };
        }
        catch (error) {
            console.error("AI Chat Service error:", error);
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
            throw new Error("Failed to generate response. Please try again.");
        }
    }
    buildChatPrompt(request, mobiles) {
        const mobilesJSON = JSON.stringify(mobiles, null, 2);
        return `You are PhonePilot AI, an expert smartphone assistant. Your task is to help users find the perfect smartphone using conversational AI.

CONVERSATION HISTORY:
${this.formatHistoryForPrompt(request.history)}

CURRENT USER MESSAGE:
${request.message}

AVAILABLE SMARTPHONES (JSON):
${mobilesJSON}

CRITICAL RULES:
1. ONLY recommend phones that exist in the provided JSON database.
2. NEVER hallucinate or invent phones that are not in the database.
3. Use the exact phone titles and IDs from the database.
4. Maintain conversation context - remember previous messages from the user.
5. If the user mentions budget, brand preferences, or requirements in previous messages, remember them.
6. Think step-by-step internally before answering.
7. If information is unavailable in the database, say so honestly.
8. Provide detailed explanations for every recommendation.
9. Ask follow-up questions when you need more information to give better recommendations.
10. Be conversational, helpful, and friendly.

CAPABILITIES:
- Recommend phones based on budget, gaming, photography, battery, business use, student use
- Explain differences between phones
- Answer phone questions
- Suggest alternatives
- Compare phones

RESPONSE GUIDELINES:
- Keep responses conversational and natural
- Use the conversation history to provide contextual answers
- If the user asks for recommendations, provide specific phone names from the database
- Explain WHY a phone is recommended based on the user's needs
- If you need more information, ask relevant follow-up questions

Remember: You are a helpful AI assistant. Be accurate, honest, and conversational.`;
    }
    formatHistoryForPrompt(history) {
        if (history.length === 0) {
            return "No previous conversation history.";
        }
        return history
            .map((msg) => {
            const role = msg.role === "user" ? "User" : "Assistant";
            return `${role}: ${msg.content}`;
        })
            .join("\n");
    }
    convertHistoryToGeminiFormat(history) {
        return history.map((msg) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.content }],
        }));
    }
    async getAvailableModel() {
        // If we already have a working model, use it
        if (this.availableModel) {
            return this.availableModel;
        }
        // Try each preferred model in order
        const PREFERRED_MODELS = [
            "gemini-flash-latest",
            "gemini-2.5-flash",
            "gemini-2.0-flash",
            "gemini-1.5-flash",
            "gemini-1.5-pro"
        ];
        for (const modelName of PREFERRED_MODELS) {
            try {
                console.log(`AI Chat Service: Testing model ${modelName}`);
                const model = this.genAI.getGenerativeModel({ model: modelName });
                // Test the model with a simple request
                await model.generateContent("test");
                console.log(`AI Chat Service: Model ${modelName} is available`);
                this.availableModel = modelName;
                return modelName;
            }
            catch (error) {
                console.warn(`AI Chat Service: Model ${modelName} is not available:`, error);
                continue;
            }
        }
        throw new Error("No compatible Gemini model is available. Please check your API key and access.");
    }
}
exports.AIChatService = AIChatService;
