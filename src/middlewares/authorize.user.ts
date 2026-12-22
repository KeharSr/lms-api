import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../types/express.js";

export function authorizeUser(...allowedRoles: UserRole[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const allowAccess = allowedRoles.includes(user.role);

      if (!allowAccess) {
        return res.status(403).json({
          success: false,
          message: "You dont have permission to access this resource",
        });
      }

      return next();
    } catch (error) {
      console.error("Error in authorizeUser middleware:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
}
