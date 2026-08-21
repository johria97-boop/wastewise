import type { NextFunction, Request, Response } from "express";
import { env } from "../config/environment.js";

export function apiKeyMiddleware(req: Request, res: Response, next: NextFunction): void {
  const provided = req.get("x-api-key") ?? req.get("X-API-Key");

  if (!env.API_KEY) {
    next();
    return;
  }

  if (!provided) {
    res.status(401).json({ error: "API key is required." });
    return;
  }

  if (provided !== env.API_KEY) {
    res.status(401).json({ error: "Invalid API key." });
    return;
  }

  next();
}
