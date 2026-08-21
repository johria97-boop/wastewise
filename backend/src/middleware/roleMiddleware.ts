/**
 * roleMiddleware.ts — Role-based access control
 */
import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../models/index.js";

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: "Access denied",
        required: roles,
        current: req.user.role,
      });
      return;
    }
    next();
  };
}
