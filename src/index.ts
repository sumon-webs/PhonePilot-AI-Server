import dotenv from "dotenv";
dotenv.config();

import client from "./config/db";
import app from "./app";
import { MobileService } from "./services/mobileService";
import { MobileController } from "./controllers/mobileController";
import { createMobileRoutes } from "./routes/mobileRoutes";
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

    // Initialize controller layer
    const mobileController = new MobileController(mobileService);

    // Register routes
    const mobileRoutes = createMobileRoutes(mobileController);
    app.use(mobileRoutes);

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
