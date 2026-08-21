/**
 * AuthContext.tsx
 *
 * Re-exports the AuthProvider and useAuth hook from lib/auth.
 * Import from this file to maintain the target architecture's context/ convention.
 */
export { AuthProvider, useAuth, ROLE_LABEL } from "@/lib/auth";
export type { Role, SessionUser } from "@/lib/auth";
