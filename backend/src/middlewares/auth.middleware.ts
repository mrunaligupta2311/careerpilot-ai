import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../services/auth/auth.service.js";
import { prisma } from "../config/database.js";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const cookieToken = req.cookies?.careerpilot_token;
  const header = req.headers.authorization;
  const bearerToken = header?.startsWith("Bearer ")
    ? header.slice(7)
    : undefined;

  const token = cookieToken || bearerToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  let claims;

  try {
    claims = verifyToken(token);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.userId },
    select: { tokenVersion: true },
  });

  if (!user || user.tokenVersion !== claims.tokenVersion) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
  }

  res.locals.userId = claims.userId;
  next();
}
