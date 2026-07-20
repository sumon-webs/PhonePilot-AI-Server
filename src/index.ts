import dotenv from "dotenv";
dotenv.config();

import client from "./config/db";
import app from "./app";
import { MobileService } from "./services/mobileService";
import { AIRecommendationService } from "./services/aiRecommendationService";
import { MobileController } from "./controllers/mobileController";
import { AIRecommendationController } from "./controllers/aiRecommendationController";
import { createMobileRoutes } from "./routes/mobileRoutes";
import { createAIRecommendationRoutes } from "./routes/aiRecommendationRoutes";
import { errorHandler } from "./middleware/errorHandler";
import { TMobile } from "./types";

const PORT = process.env.PORT || 5000;

async function main() {
  try {
    await client.connect();
    console.log("✅ MongoDB Connected");

    const db = client.db(process.env.DB_NAME);
    const mobilesCollection = db.collection<TMobile>("mobiles");

    // Initialize service layer
    const mobileService = new MobileService(mobilesCollection);
    const aiRecommendationService = new AIRecommendationService(mobilesCollection);

    // Initialize controller layer
    const mobileController = new MobileController(mobileService);
    const aiRecommendationController = new AIRecommendationController(aiRecommendationService);

    // Register routes
    const mobileRoutes = createMobileRoutes(mobileController);
    const aiRoutes = createAIRecommendationRoutes(aiRecommendationController);
    
    app.use(mobileRoutes);
    app.use(aiRoutes);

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
