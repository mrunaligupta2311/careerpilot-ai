import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../services/auth/auth.service.js";

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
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

    res.locals.userId = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
}
