/**
 * errorMiddleware.ts — Centralized error handling
 */
import type { Request, Response, NextFunction } from "express";
import { env } from "../config/environment.js";

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorMiddleware(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error("[ERROR]", err.message, err.stack);

  const statusCode = err.statusCode ?? 500;
  const response: Record<string, unknown> = {
    error: err.message ?? "Internal server error",
    code: err.code,
  };

  // Only expose stack in development
  if (env.NODE_ENV === "development") {
    response["stack"] = err.stack;
  }

  res.status(statusCode).json(response);
}

export function notFoundMiddleware(_req: Request, res: Response): void {
  res.status(404).json({ error: "Route not found" });
}

export function createError(message: string, statusCode = 500, code?: string): AppError {
  const err = new Error(message) as AppError;
  err.statusCode = statusCode;
  err.code = code;
  return err;
}
