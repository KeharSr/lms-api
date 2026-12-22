import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { isTokenRevoked } from "../cache/tokenCache.js";
import type { AuthUser } from "../types/express.js";

export const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message:
        "Either auth header is missing or you have not selected the bearer",
    });
  }

  const splitToken = authHeader.split(" ");
  const token = splitToken[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Token is missing please provide it.",
    });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(401).json({
      success: false,
      message:
        "JWT secret is not added by the admin or developer please contact them",
    });
  }

  try {
    const tokenRevoked = await isTokenRevoked(token);

    if (tokenRevoked) {
      return res.status(401).json({
        success: false,
        message: "Token revoked, please login again",
      });
    }

    const decoded = jwt.verify(token, secret) as jwt.JwtPayload & AuthUser;

    req.user = {
      userId: String(decoded.userId),
      role: decoded.role,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
