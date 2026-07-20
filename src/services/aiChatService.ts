import { Collection } from "mongodb";
import { GoogleGenAI } from "@google/genai";
import { TMobile } from "../types";

// Use the latest stable Gemini model recommended by Google
// Based on https://ai.google.dev/gemini-api/docs/models
// gemini-3.5-flash is GA and the model behind gemini-flash-latest
const DEFAULT_MODEL = "gemini-flash-lite-latest";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  history: ChatMessage[];
}

export interface ChatResponse {
  response: string;
}

export interface AIError {
  type: string;
  status?: number;
  statusText?: string;
  message: string;
  details?: any;
  model?: string;
}

export class AIChatService {
  private collection: Collection<TMobile>;
  private genAI: GoogleGenAI;
  private modelName: string;

  constructor(collection: Collection<TMobile>) {
    this.collection = collection;
    const apiKey = process.env.GEMINI_API_KEY || "";
    
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    
    this.genAI = new GoogleGenAI({ apiKey });
    this.modelName = DEFAULT_MODEL;
    console.log("AI Chat: API key loaded");
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    try {
      // Fetch all smartphones from database
      const allMobiles = await this.collection.find({}).toArray();

      if (allMobiles.length === 0) {
        console.log("AI Chat: Error=NoPhonesInDatabase");
        throw new Error("No smartphones found in database");
      }

      // Build the prompt with conversation history and phone data
      const prompt = this.buildChatPrompt(request, allMobiles);

      console.log(`AI Chat: Model=${this.modelName}`);

      // Create chat session with history
      const chat = this.genAI.chats.create({
        model: this.modelName,
        history: this.convertHistoryToGenaiFormat(request.history),
      });

      // Send message
      const response = await chat.sendMessage({
        message: request.message,
      });

      const text = response.text || "";

      return { response: text };
    } catch (error) {
      const aiError = this.handleError(error);
      console.error("AI Chat error:", JSON.stringify(aiError, null, 2));
      throw aiError;
    }
  }

  private buildChatPrompt(request: ChatRequest, mobiles: TMobile[]): string {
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

  private formatHistoryForPrompt(history: ChatMessage[]): string {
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

  private convertHistoryToGenaiFormat(history: ChatMessage[]): any[] {
    return history.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));
  }

  private handleError(error: unknown, modelName?: string): AIError & Error {
    const errorMessage = error instanceof Error ? error.message : String(error);
    let errorType = "UnknownError";
    let userMessage = "Failed to generate response. Please try again.";
    let status: number | undefined;
    let statusText: string | undefined;
    let details: any;

    // Try to parse JSON error from new SDK format
    try {
      const jsonMatch = errorMessage.match(/\{[^}]*"error"[^}]*\}/);
      if (jsonMatch) {
        const errorObj = JSON.parse(jsonMatch[0]);
        if (errorObj.error) {
          status = errorObj.error.code;
          statusText = errorObj.error.status;
          details = errorObj.error;
          
          // Parse based on extracted status code
          if (status === 429) {
            errorType = "QuotaExceeded";
            userMessage = errorObj.error.message || "API quota exceeded. Please try again later.";
          } else if (status === 403 || status === 401) {
            errorType = "InvalidAPIKey";
            userMessage = errorObj.error.message || "Invalid API key configuration.";
          } else if (status === 404) {
            errorType = "ModelNotFound";
            userMessage = errorObj.error.message || "AI model not available. Please try again later.";
          } else if (status === 400) {
            errorType = "InvalidRequest";
            userMessage = errorObj.error.message || "Invalid request to AI service.";
          } else if (status === 503) {
            errorType = "ServiceUnavailable";
            userMessage = errorObj.error.message || "AI service temporarily unavailable. Please try again later.";
          } else if (status === 500) {
            errorType = "InternalServerError";
            userMessage = errorObj.error.message || "AI service internal error. Please try again later.";
          }
        }
      }
    } catch (e) {
      // JSON parsing failed, fall back to string matching
    }

    // Fallback string matching if JSON parsing didn't set error type
    if (errorType === "UnknownError") {
      if (errorMessage.includes("429") || errorMessage.toLowerCase().includes("quota")) {
        errorType = "QuotaExceeded";
        status = 429;
        statusText = "Too Many Requests";
        userMessage = "API quota exceeded. Please try again later.";
      } else if (errorMessage.includes("403") || errorMessage.includes("401") || errorMessage.toLowerCase().includes("api key") || errorMessage.toLowerCase().includes("authentication")) {
        errorType = "InvalidAPIKey";
        status = 401;
        statusText = "Unauthorized";
        userMessage = "Invalid API key configuration.";
      } else if (errorMessage.includes("404") || errorMessage.toLowerCase().includes("not found") || errorMessage.toLowerCase().includes("not supported")) {
        errorType = "ModelNotFound";
        status = 404;
        statusText = "Not Found";
        userMessage = "AI model not available. Please try again later.";
      } else if (errorMessage.includes("400") || errorMessage.toLowerCase().includes("invalid request")) {
        errorType = "InvalidRequest";
        status = 400;
        statusText = "Bad Request";
        userMessage = "Invalid request to AI service.";
      } else if (errorMessage.toLowerCase().includes("high demand") || errorMessage.toLowerCase().includes("unavailable")) {
        errorType = "ServiceUnavailable";
        status = 503;
        statusText = "Service Unavailable";
        userMessage = "AI service is currently experiencing high demand. Please try again later.";
      } else if (errorMessage.toLowerCase().includes("network") || errorMessage.includes("ECONNREFUSED") || errorMessage.includes("fetch")) {
        errorType = "NetworkError";
        status = 503;
        statusText = "Service Unavailable";
        userMessage = "Network error. Please check your connection.";
      } else if (errorMessage.toLowerCase().includes("timeout")) {
        errorType = "TimeoutError";
        status = 504;
        statusText = "Gateway Timeout";
        userMessage = "Request timed out. Please try again.";
      } else if (errorMessage.toLowerCase().includes("500") || errorMessage.toLowerCase().includes("internal server error")) {
        errorType = "InternalServerError";
        status = 500;
        statusText = "Internal Server Error";
        userMessage = "AI service internal error. Please try again later.";
      }
    }

    const aiError: AIError & Error = {
      type: errorType,
      status,
      statusText,
      message: userMessage,
      details,
      model: modelName || this.modelName,
    } as AIError & Error;
    aiError.name = errorType;
    if (error instanceof Error) {
      aiError.stack = error.stack;
    }

    console.log(`AI Chat: Error=${errorType} Status=${status} StatusText=${statusText} Model=${modelName || this.modelName}`);

    return aiError;
  }
}
