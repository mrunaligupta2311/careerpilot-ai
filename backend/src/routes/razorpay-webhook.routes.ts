import { Router, type IRouter } from "express";
import { handleRazorpayWebhook } from "../controllers/razorpay-webhook.controller.js";

const router: IRouter = Router();

router.post("/", handleRazorpayWebhook);

export default router;
