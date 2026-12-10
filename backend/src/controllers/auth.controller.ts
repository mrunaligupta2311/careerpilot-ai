import type { Request, Response } from "express";
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateNameSchema,
  changeEmailSchema,
  changeAccountPasswordSchema,
} from "../validators/auth.validator.js";
import {
  loginUser,
  registerUser,
  confirmEmail,
  resendVerification,
  requestPasswordReset,
  resetPassword,
  updateAccountName,
  changeAccountEmail,
  changeAccountPassword,
} from "../services/auth/auth.service.js";
import { prisma } from "../config/database.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "none" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function sendError(res: Response, error: unknown, fallback: string) {
  const status = (error as { status?: number })?.status || 500;
  const message = error instanceof Error ? error.message : fallback;

  return res.status(status).json({
    success: false,
    message: status < 500 ? message : fallback,
  });
}

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid registration details",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const user = await registerUser(
      parsed.data.name,
      parsed.data.email.toLowerCase(),
      parsed.data.password
    );

    return res.status(201).json({
      success: true,
      message: "Verification code sent to your email",
      user,
      expiresIn: 600,
      resendAfter: 30,
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return sendError(res, error, "Registration failed");
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const parsed = verifyEmailSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid verification details",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const user = await confirmEmail(
      parsed.data.email.toLowerCase(),
      parsed.data.otp
    );

    return res.json({
      success: true,
      message: "Email verified successfully. Please log in.",
      user,
    });
  } catch (error) {
    return sendError(res, error, "Email verification failed");
  }
}

export async function resendVerificationCode(req: Request, res: Response) {
  const parsed = resendVerificationSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Valid email is required",
    });
  }

  try {
    await resendVerification(parsed.data.email.toLowerCase());

    return res.json({
      success: true,
      message: "If the account requires verification, a code has been sent.",
      resendAfter: 30,
    });
  } catch (error) {
    return sendError(res, error, "Unable to resend verification code");
  }
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid login details",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const result = await loginUser(
      parsed.data.email.toLowerCase(),
      parsed.data.password
    );

    res.cookie("careerpilot_token", result.token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: result.user,
    });
  } catch (error) {
    return sendError(res, error, "Login failed");
  }
}

export function logout(_req: Request, res: Response) {
  res.clearCookie("careerpilot_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "none",
    path: "/",
  });

  return res.json({ success: true, message: "Logged out successfully" });
}

export async function getCurrentUser(_req: Request, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: res.locals.userId as string },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        plan: true,
        guidedTourEnabled: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({ success: true, user });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch user",
    });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  const parsed = forgotPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Valid email is required",
    });
  }

  try {
    await requestPasswordReset(parsed.data.email.toLowerCase());

    return res.json({
      success: true,
      message: "If a verified account exists, a reset code has been sent.",
      expiresIn: 600,
      resendAfter: 30,
    });
  } catch (error) {
    return sendError(res, error, "Unable to process password reset");
  }
}

export async function changePassword(req: Request, res: Response) {
  const parsed = resetPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid password reset details",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    await resetPassword(
      parsed.data.email.toLowerCase(),
      parsed.data.otp,
      parsed.data.newPassword
    );

    return res.json({
      success: true,
      message: "Password changed successfully. Please log in.",
    });
  } catch (error) {
    return sendError(res, error, "Password reset failed");
  }
}


export async function updateName(req: Request, res: Response) {
  const parsed = updateNameSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Enter a valid name" });
  }

  try {
    const user = await updateAccountName(res.locals.userId as string, parsed.data.name);
    return res.json({ success: true, user, message: "Name updated successfully" });
  } catch (error) {
    return sendError(res, error, "Unable to update name");
  }
}

export async function updateEmail(req: Request, res: Response) {
  const parsed = changeEmailSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Enter a valid email and current password" });
  }

  try {
    const result = await changeAccountEmail(
      res.locals.userId as string,
      parsed.data.email.toLowerCase(),
      parsed.data.currentPassword
    );

    return res.json({
      success: true,
      email: result.email,
      message: "Verification code sent to your new email address",
      expiresIn: 600,
      resendAfter: 30,
    });
  } catch (error) {
    return sendError(res, error, "Unable to update email");
  }
}

export async function updateAccountPassword(req: Request, res: Response) {
  const parsed = changeAccountPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
  }

  try {
    await changeAccountPassword(
      res.locals.userId as string,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );

    return res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    return sendError(res, error, "Unable to update password");
  }
}


export async function updateGuidedTourPreference(req: Request, res: Response) {
  const enabled = req.body?.enabled;

  if (typeof enabled !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "Guide preference must be a boolean",
    });
  }

  try {
    const user = await prisma.user.update({
      where: { id: res.locals.userId as string },
      data: { guidedTourEnabled: enabled },
      select: { guidedTourEnabled: true },
    });

    return res.json({ success: true, user });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to update guide preference",
    });
  }
}
