import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/database.js";
import { EmailOtpPurpose } from "@prisma/client";
import { issueOtp, verifyOtp } from "./otp.service.js";

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
  }
  return secret;
};

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    throw Object.assign(new Error("Email already registered"), { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, email, passwordHash, emailVerified: false },
    select: { id: true, name: true, email: true },
  });

  try {
    await issueOtp(user.id, user.email, EmailOtpPurpose.VERIFY_EMAIL);
  } catch (error) {
    await prisma.user.delete({ where: { id: user.id } });
    throw error;
  }

  return user;
}

export async function confirmEmail(email: string, otp: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw Object.assign(new Error("Invalid verification request"), { status: 400 });
  }

  if (user.emailVerified) {
    throw Object.assign(new Error("Email is already verified"), { status: 409 });
  }

  await verifyOtp(user.id, EmailOtpPurpose.VERIFY_EMAIL, otp);

  return prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerifiedAt: new Date() },
    select: { id: true, name: true, email: true, emailVerified: true },
  });
}

export async function resendVerification(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.emailVerified) return;

  await issueOtp(user.id, user.email, EmailOtpPurpose.VERIFY_EMAIL);
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw Object.assign(new Error("Invalid email or password"), { status: 401 });
  }

  if (!user.emailVerified) {
    throw Object.assign(new Error("Please verify your email before logging in"), {
      status: 403,
    });
  }

  const token = jwt.sign(
    { sub: user.id, ver: user.tokenVersion },
    getSecret(),
    { expiresIn: 7 * 24 * 60 * 60 }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  };
}

export function verifyToken(token: string): { userId: string; tokenVersion: number } {
  const decoded = jwt.verify(token, getSecret());

  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    throw new Error("Invalid authentication token");
  }

  return { userId: decoded.sub, tokenVersion: typeof decoded.ver === "number" ? decoded.ver : 0 };
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.emailVerified) return;

  await issueOtp(user.id, user.email, EmailOtpPurpose.RESET_PASSWORD);
}

export async function resetPassword(
  email: string,
  otp: string,
  newPassword: string
) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.emailVerified) {
    throw Object.assign(new Error("Invalid or expired reset request"), {
      status: 400,
    });
  }

  await verifyOtp(user.id, EmailOtpPurpose.RESET_PASSWORD, otp);

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, tokenVersion: { increment: 1 } },
  });

  return true;
}


export async function updateAccountName(userId: string, name: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { name },
    select: { id: true, name: true, email: true, emailVerified: true },
  });
}

export async function changeAccountEmail(
  userId: string,
  email: string,
  currentPassword: string
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw Object.assign(new Error("Current password is incorrect"), { status: 401 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== userId) {
    throw Object.assign(new Error("This email is already registered"), { status: 409 });
  }

  if (user.email === email) {
    throw Object.assign(new Error("This is already your current email"), { status: 400 });
  }

  await prisma.user.update({
    where: { id: userId },
    data: { email, emailVerified: false, emailVerifiedAt: null },
  });

  await issueOtp(userId, email, EmailOtpPurpose.VERIFY_EMAIL);

  return { email };
}

export async function changeAccountPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw Object.assign(new Error("Current password is incorrect"), { status: 401 });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, tokenVersion: { increment: 1 } },
  });

  return true;
}
