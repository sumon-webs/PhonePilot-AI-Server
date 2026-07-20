import dotenv from "dotenv";
dotenv.config();

import client from "./config/db";
import app from "./app";
import { MobileService } from "./services/mobileService";
import { AIChatService } from "./services/aiChatService";
import { MobileController } from "./controllers/mobileController";
import { AIChatController } from "./controllers/aiChatController";
import { createMobileRoutes } from "./routes/mobileRoutes";
import { createAIChatRoutes } from "./routes/aiChatRoutes";
import { TMobile } from "./types";
import { AIComparisonService } from "./services/aiComparisonService";
import { AIComparisonController } from "./controllers/aiComparisonController";
import { createAIComparisonRoutes } from "./routes/aiComparisonRoutes";
import { errorHandler } from "./middleware/errorHandler";

const PORT = process.env.PORT || 5000;

async function main() {
  try {
    await client.connect();
    console.log("✅ MongoDB Connected");

    const db = client.db(process.env.DB_NAME);
    const mobilesCollection = db.collection<TMobile>("mobiles");

    // Initialize service layer
    const mobileService = new MobileService(mobilesCollection);
    const aiChatService = new AIChatService(mobilesCollection);
    const aiComparisonService = new AIComparisonService(mobilesCollection);

    // Initialize controller layer
    const mobileController = new MobileController(mobileService);
    const aiChatController = new AIChatController(aiChatService);
    const aiComparisonController = new AIComparisonController(aiComparisonService);

    // Register routes
    const mobileRoutes = createMobileRoutes(mobileController);
    const aiChatRoutes = createAIChatRoutes(aiChatController);
    const aiComparisonRoutes = createAIComparisonRoutes(aiComparisonController);

    app.use(mobileRoutes);
    app.use(aiChatRoutes);
    app.use(aiComparisonRoutes);

    // Error handling middleware
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

main();
