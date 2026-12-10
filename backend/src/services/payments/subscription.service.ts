import { prisma } from "../../config/database.js";
import { razorpay } from "../../config/razorpay.js";

export async function createSubscription(userId: string) {
  const planId = process.env.RAZORPAY_PLAN_ID;

  if (!planId) {
    throw new Error("Razorpay plan ID is not configured");
  }

  return prisma.$transaction(
    async (tx) => {
      // Serialize subscription creation for this user.
      await tx.$queryRaw`
        SELECT 1::int AS locked
        FROM (
          SELECT pg_advisory_xact_lock(hashtextextended(${userId}, 0))
        ) AS advisory_lock
      `;

      const existing = await tx.subscription.findFirst({
        where: {
          userId,
          status: { in: ["created", "authenticated", "active", "pending"] },
        },
        orderBy: { createdAt: "desc" },
      });

      if (existing) {
        if (existing.status !== "created") {
          throw new Error(
            "An existing subscription is already in progress or active."
          );
        }

        const age = Date.now() - existing.createdAt.getTime();
        const staleAfter = 24 * 60 * 60 * 1000;

        let remote;

        try {
          remote = await razorpay.subscriptions.fetch(
            existing.razorpaySubscriptionId
          );
        } catch {
          throw new Error(
            "We couldn't verify your previous checkout. Please try again shortly."
          );
        }

        if (remote.status === "created" && age < staleAfter) {
          return {
            subscriptionId: remote.id,
            shortUrl: remote.short_url,
            status: remote.status,
          };
        }

        if (
          remote.status === "created" &&
          age >= staleAfter &&
          (remote.paid_count ?? 0) === 0 &&
          (remote.auth_attempts ?? 0) === 0
        ) {
          const cancelled = await razorpay.subscriptions.cancel(
            remote.id,
            false
          );

          await tx.subscription.update({
            where: { id: existing.id },
            data: { status: cancelled.status },
          });
        } else if (
          ["cancelled", "completed", "halted"].includes(remote.status)
        ) {
          await tx.subscription.update({
            where: { id: existing.id },
            data: { status: remote.status },
          });
        } else {
          await tx.subscription.update({
            where: { id: existing.id },
            data: { status: remote.status },
          });

          throw new Error(
            "An existing subscription is already in progress or active."
          );
        }
      }

      const subscription = await razorpay.subscriptions.create({
        plan_id: planId,
        total_count: 120,
        quantity: 1,
        customer_notify: 1,
        expire_by: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
        notes: {
          userId,
          product: "CareerPilot AI Premium",
        },
      });

      await tx.subscription.create({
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
    },
    {
      maxWait: 10000,
      timeout: 120000,
    }
  );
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
