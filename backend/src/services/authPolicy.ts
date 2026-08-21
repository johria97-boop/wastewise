import { env } from "../config/environment.js";
import type { UserRole } from "../models/index.js";

const ROLE_VALUES = new Set<UserRole>(["citizen", "authority", "fleet", "admin"]);

function csv(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

const authorityEmails = csv(env.AUTHORITY_SIGNUP_EMAILS);
const adminEmails = csv(env.ADMIN_SIGNUP_EMAILS);
const demoEmailsByRole: Record<UserRole, string> = {
  citizen: "citizen@wastewise.city",
  authority: "authority@wastewise.city",
  fleet: "fleet@wastewise.city",
  admin: "admin@wastewise.city",
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && ROLE_VALUES.has(value as UserRole);
}

export function isEmailAllowedForRole(role: UserRole, email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === demoEmailsByRole[role]) return true;

  if (role === "authority") return authorityEmails.includes(normalized);
  if (role === "admin") return adminEmails.includes(normalized);
  return normalized.endsWith("@gmail.com");
}

export function resolveRoleFromEmail(email: string, requestedRole: unknown): UserRole {
  const normalized = email.trim().toLowerCase();

  if (adminEmails.includes(normalized)) return "admin";
  if (authorityEmails.includes(normalized)) return "authority";
  if (isUserRole(requestedRole) && isEmailAllowedForRole(requestedRole, normalized)) return requestedRole;

  return "citizen";
}
