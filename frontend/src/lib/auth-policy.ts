import type { Role } from "@/lib/auth";

function csvEnv(key: string): string[] {
  return ((import.meta.env[key] as string | undefined) ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export const AUTHORITY_SIGNUP_EMAILS = csvEnv("VITE_AUTHORITY_SIGNUP_EMAILS");
export const ADMIN_SIGNUP_EMAILS = csvEnv("VITE_ADMIN_SIGNUP_EMAILS");
const DEMO_EMAILS_BY_ROLE: Record<Role, string> = {
  citizen: "citizen@wastewise.city",
  authority: "authority@wastewise.city",
  fleet: "fleet@wastewise.city",
  admin: "admin@wastewise.city",
};

export function isGmail(email: string): boolean {
  return email.trim().toLowerCase().endsWith("@gmail.com");
}

export function isEmailAllowedForRole(role: Role, email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === DEMO_EMAILS_BY_ROLE[role]) return true;

  if (role === "authority") {
    return AUTHORITY_SIGNUP_EMAILS.includes(normalized);
  }

  if (role === "admin") {
    return ADMIN_SIGNUP_EMAILS.includes(normalized);
  }

  return isGmail(normalized);
}

export function roleRestrictionMessage(role: Role): string {
  if (role === "authority") return "Use one of the authority emails configured in VITE_AUTHORITY_SIGNUP_EMAILS.";
  if (role === "admin") return "Use one of the admin emails configured in VITE_ADMIN_SIGNUP_EMAILS.";
  return "Citizen and fleet accounts must use a Gmail address.";
}
