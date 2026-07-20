import { Router } from "express";
import { MobileController } from "../controllers/mobileController";
import { verifyToken } from "../middleware/auth";

export const createMobileRoutes = (mobileController: MobileController) => {
  const router = Router();

  // Public routes
  router.get("/api/mobiles", mobileController.getAllMobiles);
  router.get("/api/mobiles/:id", mobileController.getMobileById);

  // Protected routes
  router.post("/api/mobiles", verifyToken, mobileController.createMobile);
  router.get("/api/my-mobiles/:userId", verifyToken, mobileController.getMobilesByUserId);
  router.get("/api/my-mobiles/:userId/:id", verifyToken, mobileController.getMobileByUserIdAndId);
  router.delete("/api/my-mobiles/:userId/:id", verifyToken, mobileController.deleteMobile);

  return router;
};
