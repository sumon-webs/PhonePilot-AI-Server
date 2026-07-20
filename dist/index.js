"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const db_1 = __importDefault(require("./config/db"));
const app_1 = __importDefault(require("./app"));
const mobileService_1 = require("./services/mobileService");
const aiRecommendationService_1 = require("./services/aiRecommendationService");
const mobileController_1 = require("./controllers/mobileController");
const aiRecommendationController_1 = require("./controllers/aiRecommendationController");
const mobileRoutes_1 = require("./routes/mobileRoutes");
const aiRecommendationRoutes_1 = require("./routes/aiRecommendationRoutes");
const errorHandler_1 = require("./middleware/errorHandler");
const PORT = process.env.PORT || 5000;
async function main() {
    try {
        await db_1.default.connect();
        console.log("✅ MongoDB Connected");
        const db = db_1.default.db(process.env.DB_NAME);
        const mobilesCollection = db.collection("mobiles");
        // Initialize service layer
        const mobileService = new mobileService_1.MobileService(mobilesCollection);
        const aiRecommendationService = new aiRecommendationService_1.AIRecommendationService(mobilesCollection);
        // Initialize controller layer
        const mobileController = new mobileController_1.MobileController(mobileService);
        const aiRecommendationController = new aiRecommendationController_1.AIRecommendationController(aiRecommendationService);
        // Register routes
        const mobileRoutes = (0, mobileRoutes_1.createMobileRoutes)(mobileController);
        const aiRoutes = (0, aiRecommendationRoutes_1.createAIRecommendationRoutes)(aiRecommendationController);
        app_1.default.use(mobileRoutes);
        app_1.default.use(aiRoutes);
        // Error handling middleware
        app_1.default.use(errorHandler_1.errorHandler);
        app_1.default.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
}
main();
