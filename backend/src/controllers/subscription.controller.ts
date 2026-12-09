import type { Request, Response } from "express";
import crypto from "node:crypto";
import { prisma } from "../config/database.js";
import { cancelSubscription, createSubscription, getSubscriptionStatus } from "../services/payments/subscription.service.js";

export async function startSubscription(_req: Request, res: Response) {
  try {
    const userId = res.locals.userId as string;

    const subscription = await createSubscription(userId);

    return res.status(201).json({
      success: true,
      message: "Subscription created successfully",
      data: subscription,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("already in progress or active")) {
      return res.status(409).json({
        success: false,
        message: "You already have a subscription in progress or active.",
      });
    }

    console.error("Subscription creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create subscription. Please try again.",
    });
  }
}


export async function verifySubscriptionPayment(req: Request, res: Response) {
  try {
    const userId = res.locals.userId as string;
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = req.body;

    if (
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_subscription_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return res.status(400).json({ success: false, message: "Invalid payment verification data." });
    }

    const subscription = await prisma.subscription.findFirst({
      where: { razorpaySubscriptionId: razorpay_subscription_id, userId },
    });

    if (!subscription) {
      return res.status(404).json({ success: false, message: "Subscription not found." });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "Payment verification is unavailable." });
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_payment_id}|${razorpay_subscription_id}`)
      .digest();

    const received = Buffer.from(razorpay_signature, "hex");

    if (!crypto.timingSafeEqual(expected, received)) {
      return res.status(400).json({ success: false, message: "Payment signature verification failed." });
    }

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { lastPaymentId: razorpay_payment_id },
    });

    return res.status(200).json({
      success: true,
      message: "Payment signature verified. Subscription activation is being confirmed.",
    });
  } catch (error) {
    console.error("Subscription payment verification failed:", error);
    return res.status(500).json({ success: false, message: "Unable to verify payment." });
  }
}


export async function cancelUserSubscription(_req: Request, res: Response) {
  try {
    const userId = res.locals.userId as string;
    const result = await cancelSubscription(userId);

    return res.status(200).json({
      success: true,
      message: "Subscription cancellation scheduled at the end of the billing cycle.",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "No active subscription found.") {
      return res.status(404).json({ success: false, message: error.message });
    }

    console.error("Subscription cancellation failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to cancel subscription. Please try again.",
    });
  }
}


export async function getUserSubscriptionStatus(_req: Request, res: Response) {
  try {
    const userId = res.locals.userId as string;
    const subscription = await getSubscriptionStatus(userId);

    return res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    console.error("Subscription status retrieval failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve subscription status.",
    });
  }
}
