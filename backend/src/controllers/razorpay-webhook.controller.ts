import type { Request, Response } from "express";
import crypto from "node:crypto";
import { prisma } from "../config/database.js";

export async function handleRazorpayWebhook(req: Request, res: Response) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"] as string;
    const eventId = req.headers["x-razorpay-event-id"] as string;

    if (!secret || !Buffer.isBuffer(req.body) || !signature || !eventId) {
      return res.status(400).json({ success: false });
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest();

    if (!/^[a-f0-9]{64}$/i.test(signature)) {
      return res.status(400).json({ success: false });
    }

    const received = Buffer.from(signature, "hex");

    if (!crypto.timingSafeEqual(expected, received)) {
      return res.status(400).json({ success: false });
    }

    const payload = JSON.parse(req.body.toString("utf8"));
    const event = payload.event;

    if (typeof event !== "string") {
      return res.status(400).json({ success: false });
    }

    const entity = payload.payload?.subscription?.entity;
    const subscriptionId = entity?.id;

    if (typeof subscriptionId !== "string") {
      return res.status(400).json({ success: false });
    }

    await prisma.$transaction(async (tx) => {
      const existing = await tx.subscription.findUnique({
        where: { razorpaySubscriptionId: subscriptionId },
      });

      // Return 500 so Razorpay retries if our subscription record is not ready.
      if (!existing) {
        throw new Error("Subscription record not found; retry webhook delivery.");
      }

      const updateData: {
        status: string;
        currentStart?: Date;
        currentEnd?: Date;
        endedAt?: Date;
        lastPaymentId?: string;
          cancellationScheduled?: boolean;
          cancellationEffectiveAt?: Date;
      } = {
        status: entity.status || existing.status,
      };

      if (typeof entity.current_start === "number") {
        updateData.currentStart = new Date(entity.current_start * 1000);
      }
      if (typeof entity.current_end === "number") {
        updateData.currentEnd = new Date(entity.current_end * 1000);
      }
      if (typeof entity.ended_at === "number") {
        updateData.endedAt = new Date(entity.ended_at * 1000);
      }

      if (typeof entity.has_scheduled_changes === "boolean") {
          updateData.cancellationScheduled = entity.has_scheduled_changes;
        }

        if (typeof entity.change_scheduled_at === "number" && entity.change_scheduled_at > 0) {
          updateData.cancellationEffectiveAt = new Date(entity.change_scheduled_at * 1000);
        } else if (entity.has_scheduled_changes === false) {
          updateData.cancellationEffectiveAt = undefined;
        }

        const paymentId = payload.payload?.payment?.entity?.id;
      if (typeof paymentId === "string") {
        updateData.lastPaymentId = paymentId;
      }

      await tx.subscription.update({
        where: { id: existing.id },
        data: updateData,
      });

      await tx.razorpayWebhookEvent.create({
        data: { eventId, event },
      });

      const subscriptions = await tx.subscription.findMany({
        where: { userId: existing.userId },
        select: { status: true, currentEnd: true },
      });

      const now = new Date();
      const hasPremiumAccess = subscriptions.some((item) => {
        if (item.status === "active") return true;

        return ["cancelled", "halted", "paused", "completed"].includes(item.status)
          && item.currentEnd !== null
          && item.currentEnd > now;
      });

      await tx.user.update({
        where: { id: existing.userId },
        data: { plan: hasPremiumAccess ? "PREMIUM" : "FREE" },
      });
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return res.status(200).json({ success: true, duplicate: true });
    }

    console.error("Razorpay webhook processing failed:", error);
    return res.status(500).json({ success: false });
  }
}
