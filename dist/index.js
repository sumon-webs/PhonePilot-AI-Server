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
const mobileController_1 = require("./controllers/mobileController");
const mobileRoutes_1 = require("./routes/mobileRoutes");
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
        // Initialize controller layer
        const mobileController = new mobileController_1.MobileController(mobileService);
        // Register routes
        const mobileRoutes = (0, mobileRoutes_1.createMobileRoutes)(mobileController);
        app_1.default.use(mobileRoutes);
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
