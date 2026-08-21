/**
 * authMiddleware.ts - Supabase token verification with local JWT fallback.
 */
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/environment.js";
import type { UserRole } from "../models/index.js";
import { resolveRoleFromEmail } from "../services/authPolicy.js";
import { supabase } from "../services/supabaseService.js";

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  name: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

async function verifySupabaseToken(token: string): Promise<JwtPayload | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user?.email) return null;

  const metadata = data.user.user_metadata ?? {};
  const name =
    typeof metadata["name"] === "string"
      ? metadata["name"]
      : typeof metadata["full_name"] === "string"
        ? metadata["full_name"]
        : data.user.email;
  const role = resolveRoleFromEmail(data.user.email, metadata["role"]);

  return {
    userId: data.user.id,
    email: data.user.email.toLowerCase(),
    role,
    name,
  };
}

function verifyLocalJwt(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authorization token required" });
    return;
  }

  const token = authHeader.slice(7);
  const decoded = (await verifySupabaseToken(token)) ?? verifyLocalJwt(token);

  if (!decoded) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  req.user = decoded;
  next();
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    req.user = (await verifySupabaseToken(token)) ?? verifyLocalJwt(token) ?? undefined;
  }
  next();
}
