"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMobileRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const createMobileRoutes = (mobileController) => {
    const router = (0, express_1.Router)();
    // Public routes
    router.get("/api/mobiles", mobileController.getAllMobiles);
    router.get("/api/mobiles/:id", mobileController.getMobileById);
    // Protected routes
    router.post("/api/mobiles", auth_1.verifyToken, mobileController.createMobile);
    router.get("/api/my-mobiles/:userId", auth_1.verifyToken, mobileController.getMobilesByUserId);
    router.get("/api/my-mobiles/:userId/:id", auth_1.verifyToken, mobileController.getMobileByUserIdAndId);
    router.delete("/api/my-mobiles/:userId/:id", auth_1.verifyToken, mobileController.deleteMobile);
    return router;
};
exports.createMobileRoutes = createMobileRoutes;
