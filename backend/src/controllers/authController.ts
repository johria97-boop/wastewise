/**
 * authController.ts — Authentication endpoints
 */
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/environment.js";
import { query, isDatabaseAvailable } from "../config/database.js";
import type { UserRole } from "../models/index.js";
import { isEmailAllowedForRole } from "../services/authPolicy.js";

const DEMO_PASSWORD = "demo1234";
const DEMO_PASSWORD_HASH = bcrypt.hashSync(DEMO_PASSWORD, 10);

const DEMO_ACCOUNTS: Record<string, { name: string; role: UserRole }> = {
  "citizen@wastewise.city": { name: "Ananya Rao", role: "citizen" },
  "authority@wastewise.city": { name: "Ward Officer Mehta", role: "authority" },
  "fleet@wastewise.city": { name: "Driver R. Kapoor", role: "fleet" },
  "admin@wastewise.city": { name: "System Administrator", role: "admin" },
};

function signToken(payload: { userId: string; email: string; role: UserRole; name: string }): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);
}

async function syncAuthenticatedUser(user: { userId: string; email: string; role: UserRole; name: string }) {
  if (!isDatabaseAvailable()) return;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(user.userId)) {
    return;
  }

  await query(
    `INSERT INTO users (id, name, email, role, active)
     VALUES ($1, $2, $3, $4, true)
     ON CONFLICT (email)
     DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, active = true, updated_at = NOW()`,
    [user.userId, user.name, user.email, user.role],
  );
}

export const authController = {
  async login(req: Request, res: Response): Promise<void> {
    const rawEmail = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";
    const role = (typeof req.body?.role === "string" ? req.body.role : undefined) as UserRole | undefined;

    if (!rawEmail || !rawPassword) {
      res.status(400).json({ error: "Email and password required" });
      return;
    }

    const email = rawEmail.toLowerCase();

    if (isDatabaseAvailable()) {
      const result = await query(
        `SELECT id, name, email, role, password_hash FROM users WHERE email = $1 AND active = true`,
        [email],
      );

      if (result && result.rows.length > 0) {
        const user = result.rows[0];
        const passwordHash = typeof user.password_hash === "string" ? user.password_hash : "";

        if (passwordHash && (await bcrypt.compare(rawPassword, passwordHash))) {
          const token = signToken({ userId: user.id, email: user.email, role: user.role, name: user.name });
          res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
          return;
        }

        if (!passwordHash) {
          res.status(401).json({ error: "No password hash configured for this account" });
          return;
        }
      }
    }

    const demo = DEMO_ACCOUNTS[email];
    if (demo && (await bcrypt.compare(rawPassword, DEMO_PASSWORD_HASH))) {
      const userRole = role ?? demo.role;
      const token = signToken({ userId: `demo-${userRole}`, email, role: userRole, name: demo.name });
      res.json({
        token,
        user: { id: `demo-${userRole}`, name: demo.name, email, role: userRole, demo: true },
      });
      return;
    }

    res.status(401).json({ error: "Invalid credentials" });
  },

  async logout(_req: Request, res: Response): Promise<void> {
    res.json({ message: "Logged out successfully" });
  },

  async me(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    if (!isEmailAllowedForRole(req.user.role, req.user.email)) {
      res.status(403).json({ error: "Email is not allowed for this role" });
      return;
    }

    await syncAuthenticatedUser(req.user);
    res.json({ user: req.user });
  },

  // Redirects the user to Google's OAuth 2.0 consent screen.
  async googleRedirect(req: Request, res: Response): Promise<void> {
    const role = typeof req.query?.role === "string" ? req.query.role : "citizen";
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_REDIRECT_URI) {
      res.status(500).json({ error: "Google OAuth not configured on server" });
      return;
    }

    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: env.GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      access_type: "online",
      prompt: "select_account",
      state: JSON.stringify({ role }),
    });

    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  },

  // Handles Google's OAuth callback, exchanges code for tokens, fetches user info,
  // creates/looks-up the user in the DB, issues a JWT and redirects to frontend with token.
  async googleCallback(req: Request, res: Response): Promise<void> {
    const code = typeof req.query?.code === "string" ? req.query.code : null;
    const stateRaw = typeof req.query?.state === "string" ? req.query.state : undefined;
    let state: { role?: UserRole } | undefined;
    try {
      if (stateRaw) state = JSON.parse(stateRaw);
    } catch (e) {
      // ignore
    }

    if (!code || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_REDIRECT_URI) {
      res.status(400).json({ error: "Missing OAuth parameters" });
      return;
    }

    try {
      // Exchange code for tokens
      const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: env.GOOGLE_REDIRECT_URI,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenResp.ok) {
        const txt = await tokenResp.text();
        console.error("Google token exchange failed:", txt);
        res.status(502).json({ error: "Failed to exchange code for token" });
        return;
      }

      const tokenJson = (await tokenResp.json()) as { access_token?: string };
      const accessToken = tokenJson.access_token as string | undefined;
      if (!accessToken) {
        res.status(502).json({ error: "No access token from Google" });
        return;
      }

      // Fetch user info
      const userResp = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!userResp.ok) {
        const txt = await userResp.text();
        console.error("Google userinfo failed:", txt);
        res.status(502).json({ error: "Failed to fetch user info from Google" });
        return;
      }

      const profile = (await userResp.json()) as { email?: string; name?: string };
      const email = (typeof profile.email === "string" ? profile.email.toLowerCase() : undefined) as string | undefined;
      const name = typeof profile.name === "string" ? profile.name : profile.email ?? "Google User";

      if (!email) {
        res.status(400).json({ error: "Google profile did not include an email" });
        return;
      }

      // Try to find or create a user in the DB
      let userId: string | null = null;
      let roleToUse: UserRole = (state?.role as UserRole) ?? ("citizen" as UserRole);

      if (isDatabaseAvailable()) {
        const found = await query(`SELECT id, name, email, role FROM users WHERE email = $1 AND active = true`, [
          email,
        ]);
        if (found && found.rows.length > 0) {
          userId = found.rows[0].id;
          roleToUse = found.rows[0].role ?? roleToUse;
        } else {
          // create a lightweight user record (no password)
          const insert = await query(
            `INSERT INTO users (name, email, role, active) VALUES ($1, $2, $3, true) RETURNING id`,
            [name, email, roleToUse],
          );
          if (insert && insert.rows.length > 0) userId = insert.rows[0].id;
        }
      }

      // If DB not available, create a demo-style id
      if (!userId) userId = `oauth-google:${email}`;

      const token = signToken({ userId, email, role: roleToUse, name });

      // Redirect to frontend with token in query string (frontend should capture and store)
      const redirectBase = env.FRONTEND_URL.replace(/\/$/, "");
      const redirectUrl = `${redirectBase}/?oauth_token=${encodeURIComponent(token)}`;
      res.redirect(redirectUrl);
    } catch (err) {
      console.error("OAuth callback error", err);
      res.status(500).json({ error: "OAuth processing error" });
    }
  },
};
