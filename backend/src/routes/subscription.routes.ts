import { Router, type IRouter } from "express";
import { cancelUserSubscription, getUserSubscriptionStatus, startSubscription, verifySubscriptionPayment } from "../controllers/subscription.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router: IRouter = Router();

router.get("/status", requireAuth, getUserSubscriptionStatus);
router.post("/create", requireAuth, startSubscription);
router.post("/verify", requireAuth, verifySubscriptionPayment);
router.post("/cancel", requireAuth, cancelUserSubscription);

export default router;
