import type { Request, Response } from "express";
import crypto from "node:crypto";
import { prisma } from "../config/database.js";

const allowedEvents = new Set([
  "subscription.authenticated",
  "subscription.activated",
  "subscription.charged",
  "subscription.completed",
  "subscription.halted",
  "subscription.paused",
  "subscription.pending",
  "subscription.resumed",
  "subscription.cancelled",
  "subscription.updated",
]);

export async function handleRazorpayWebhook(
  req: Request,
  res: Response
) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.headers["x-razorpay-event-id"];

    if (
      !secret ||
      !Buffer.isBuffer(req.body) ||
      typeof signature !== "string" ||
      typeof eventId !== "string"
    ) {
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

    if (!allowedEvents.has(event)) {
      return res.status(200).json({
        success: true,
        ignored: true,
      });
    }

    const entity = payload.payload?.subscription?.entity;
    const subscriptionId = entity?.id;
    const eventTimestamp = payload.created_at;

    if (
      typeof subscriptionId !== "string" ||
      typeof eventTimestamp !== "number" ||
      !Number.isFinite(eventTimestamp) ||
      eventTimestamp <= 0
    ) {
      return res.status(400).json({ success: false });
    }

    const webhookDate = new Date(eventTimestamp * 1000);

    if (Number.isNaN(webhookDate.getTime())) {
      return res.status(400).json({ success: false });
    }

    await prisma.$transaction(async (tx) => {
      // Claim event. Unique eventId prevents duplicate processing.
      await tx.razorpayWebhookEvent.create({
        data: { eventId, event },
      });

      // Serialize updates to this subscription.
      await tx.$queryRaw`
        SELECT "id"
        FROM "Subscription"
        WHERE "razorpaySubscriptionId" = ${subscriptionId}
        FOR UPDATE
      `;

      const existing = await tx.subscription.findUnique({
        where: { razorpaySubscriptionId: subscriptionId },
      });

      if (!existing) {
        throw new Error(
          "Subscription record not found; retry webhook delivery."
        );
      }

      // Ignore older events instead of overwriting newer state.
      if (
        existing.lastWebhookAt &&
        webhookDate < existing.lastWebhookAt
      ) {
        return;
      }

      const updateData: {
        status: string;
        lastWebhookAt: Date;
        currentStart?: Date;
        currentEnd?: Date;
        endedAt?: Date;
        lastPaymentId?: string;
        cancellationScheduled?: boolean;
        cancellationEffectiveAt?: Date | null;
      } = {
        status:
          typeof entity.status === "string"
            ? entity.status
            : existing.status,
        lastWebhookAt: webhookDate,
      };

      if (typeof entity.current_start === "number") {
        updateData.currentStart = new Date(
          entity.current_start * 1000
        );
      }

      if (typeof entity.current_end === "number") {
        updateData.currentEnd = new Date(
          entity.current_end * 1000
        );
      }

      if (typeof entity.ended_at === "number") {
        updateData.endedAt = new Date(
          entity.ended_at * 1000
        );
      }

      if (typeof entity.has_scheduled_changes === "boolean") {
        updateData.cancellationScheduled =
          entity.has_scheduled_changes;
      }

      if (
        typeof entity.change_scheduled_at === "number" &&
        entity.change_scheduled_at > 0
      ) {
        updateData.cancellationEffectiveAt = new Date(
          entity.change_scheduled_at * 1000
        );
      } else if (entity.has_scheduled_changes === false) {
        updateData.cancellationEffectiveAt = null;
      }

      const paymentId = payload.payload?.payment?.entity?.id;

      if (typeof paymentId === "string") {
        updateData.lastPaymentId = paymentId;
      }

      await tx.subscription.update({
        where: { id: existing.id },
        data: updateData,
      });

      // Serialize plan recalculation across all subscriptions of a user.
      await tx.$queryRaw`
        SELECT "id"
        FROM "User"
        WHERE "id" = ${existing.userId}
        FOR UPDATE
      `;

      const subscriptions = await tx.subscription.findMany({
        where: { userId: existing.userId },
        select: { status: true, currentEnd: true },
      });

      const now = new Date();

      const hasPremiumAccess = subscriptions.some((item) => {
        if (item.status === "active") {
          return true;
        }

        return [
          "cancelled",
          "halted",
          "paused",
          "completed",
        ].includes(item.status)
          && item.currentEnd !== null
          && item.currentEnd > now;
      });

      await tx.user.update({
        where: { id: existing.userId },
        data: {
          plan: hasPremiumAccess ? "PREMIUM" : "FREE",
        },
      });
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return res.status(200).json({
        success: true,
        duplicate: true,
      });
    }

    console.error("Razorpay webhook processing failed:", error);

    return res.status(500).json({ success: false });
  }
}
