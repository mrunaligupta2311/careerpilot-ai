import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { EmailOtpPurpose } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { sendOtpEmail } from "../email/email.service.js";

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const HOURLY_LIMIT = 5;
const MAX_ATTEMPTS = 5;

export async function issueOtp(
  userId: string,
  email: string,
  purpose: EmailOtpPurpose
) {
  const now = new Date();

  const recentOtps = await prisma.emailOtp.findMany({
    where: {
      userId,
      purpose,
      createdAt: { gte: new Date(now.getTime() - 60 * 60 * 1000) },
    },
    orderBy: { createdAt: "desc" },
  });

  const latest = recentOtps[0];

  if (latest && now.getTime() - latest.createdAt.getTime() < RESEND_COOLDOWN_MS) {
    throw Object.assign(new Error("Please wait before requesting another code"), {
      status: 429,
    });
  }

  if (recentOtps.length >= HOURLY_LIMIT) {
    throw Object.assign(new Error("OTP request limit reached. Try again later"), {
      status: 429,
    });
  }

  const otp = randomInt(100000, 1000000).toString();
  const otpHash = await bcrypt.hash(otp, 10);

  await prisma.emailOtp.updateMany({
    where: {
      userId,
      purpose,
      consumedAt: null,
    },
    data: { consumedAt: now },
  });

  const record = await prisma.emailOtp.create({
    data: {
      userId,
      purpose,
      otpHash,
      expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
    },
  });

  try {
    await sendOtpEmail(email, otp, purpose);
  } catch (error) {
    console.error("OTP email delivery failed:", error);
    await prisma.emailOtp.delete({ where: { id: record.id } });
    throw new Error("Unable to send verification email. Please try again.");
  }

  return { expiresIn: 600, resendAfter: 30 };
}

export async function verifyOtp(
  userId: string,
  purpose: EmailOtpPurpose,
  otp: string
) {
  const record = await prisma.emailOtp.findFirst({
    where: {
      userId,
      purpose,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    throw Object.assign(new Error("Invalid or expired verification code"), {
      status: 400,
    });
  }

  if (record.expiresAt <= new Date()) {
    await prisma.emailOtp.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });

    throw Object.assign(new Error("Verification code has expired"), {
      status: 400,
    });
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    throw Object.assign(new Error("Maximum verification attempts reached"), {
      status: 429,
    });
  }

  await prisma.emailOtp.update({
    where: { id: record.id },
    data: { attempts: { increment: 1 } },
  });

  const valid = await bcrypt.compare(otp, record.otpHash);

  if (!valid) {
    throw Object.assign(new Error("Invalid verification code"), {
      status: 400,
    });
  }

  await prisma.emailOtp.update({
    where: { id: record.id },
    data: { consumedAt: new Date() },
  });

  return true;
}
