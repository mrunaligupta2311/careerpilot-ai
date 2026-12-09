import { prisma } from "../../config/database.js";
import { razorpay } from "../../config/razorpay.js";

export async function createSubscription(userId: string) {
  const planId = process.env.RAZORPAY_PLAN_ID;

  if (!planId) {
    throw new Error("Razorpay plan ID is not configured");
  }

  const existing = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: ["created", "authenticated", "active", "pending"] },
    },
  });

  if (existing) {
    throw new Error("An existing subscription is already in progress or active.");
  }

  const subscription = await razorpay.subscriptions.create({
    plan_id: planId,
    total_count: 120,
    quantity: 1,
    customer_notify: 1,
    notes: {
      userId,
      product: "CareerPilot AI Premium",
    },
  });

  await prisma.subscription.create({
    data: {
      userId,
      razorpaySubscriptionId: subscription.id,
      razorpayPlanId: planId,
      status: subscription.status,
    },
  });

  return {
    subscriptionId: subscription.id,
    shortUrl: subscription.short_url,
    status: subscription.status,
  };
}


export async function cancelSubscription(userId: string) {
  const existing = await prisma.subscription.findFirst({
    where: { userId, status: "active" },
    orderBy: { createdAt: "desc" },
  });

  if (!existing) {
    throw new Error("No active subscription found.");
  }

  const cancelled = await razorpay.subscriptions.cancel(
    existing.razorpaySubscriptionId,
    true
  );

  await prisma.subscription.update({
    where: { id: existing.id },
    data: {
      status: cancelled.status,
      currentStart: cancelled.current_start
        ? new Date(cancelled.current_start * 1000)
        : existing.currentStart,
      currentEnd: cancelled.current_end
        ? new Date(cancelled.current_end * 1000)
        : existing.currentEnd,
      endedAt: cancelled.ended_at
        ? new Date(cancelled.ended_at * 1000)
        : existing.endedAt,
      cancellationScheduled: cancelled.has_scheduled_changes,
      cancellationEffectiveAt: cancelled.change_scheduled_at
        ? new Date(cancelled.change_scheduled_at * 1000)
        : existing.currentEnd,
    },
  });

  return {
    status: cancelled.status,
    cancellationScheduled: cancelled.has_scheduled_changes,
    effectiveAt: cancelled.change_scheduled_at
      ? new Date(cancelled.change_scheduled_at * 1000)
      : existing.currentEnd,
  };
}


export async function getSubscriptionStatus(userId: string) {
  const subscription = await prisma.subscription.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      status: true,
      currentStart: true,
      currentEnd: true,
      cancellationScheduled: true,
      cancellationEffectiveAt: true,
      createdAt: true,
    },
  });

  return subscription;
}
