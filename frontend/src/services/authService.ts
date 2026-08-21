/**
 * authService.ts — Authentication API service
 */
import { API_BASE } from "./api";
import type { Role, SessionUser } from "@/lib/auth";
import { isEmailAllowedForRole } from "@/lib/auth-policy";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export interface LoginPayload {
  email: string;
  password: string;
  role: Role;
}

export interface LoginResponse {
  user: SessionUser;
  token: string;
}

/**
 * Demo credentials (used when backend is unavailable)
 */
export const DEMO_CREDENTIALS: Record<Role, { email: string; password: string }> = {
  citizen: { email: "citizen@wastewise.city", password: "demo1234" },
  authority: { email: "authority@wastewise.city", password: "demo1234" },
  fleet: { email: "fleet@wastewise.city", password: "demo1234" },
  admin: { email: "admin@wastewise.city", password: "demo1234" },
};

const API_KEY = (import.meta.env["VITE_API_KEY"] as string | undefined) ?? "wastewise-demo-key";
const PENDING_OAUTH_ROLE_KEY = "wastewise.pendingOAuthRole";

function getOAuthRedirectUrl() {
  const configured = (import.meta.env["VITE_AUTH_REDIRECT_URL"] as string | undefined)?.trim();
  if (configured) return configured;

  return new URL("login", `${window.location.origin}${import.meta.env.BASE_URL}`).toString();
}

function userFromSupabaseAuth(authUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}, fallbackRole: Role): SessionUser {
  const metadata = authUser.user_metadata ?? {};
  const role = typeof metadata["role"] === "string" ? (metadata["role"] as Role) : fallbackRole;
  const name =
    typeof metadata["name"] === "string"
      ? metadata["name"]
      : typeof metadata["full_name"] === "string"
        ? metadata["full_name"]
        : authUser.email ?? "WasteWise User";

  return {
    id: authUser.id,
    name,
    email: authUser.email ?? "",
    role,
    demo: false,
  };
}

export async function loginWithSupabase(payload: LoginPayload): Promise<LoginResponse | null> {
  if (!supabase || !isSupabaseConfigured) return loginUser(payload);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: payload.email,
    password: payload.password,
  });

  if (error || !data.session?.access_token || !data.user) return loginUser(payload);

  const response = {
    token: data.session.access_token,
    user: userFromSupabaseAuth(data.user, payload.role),
  };

  return (await getCurrentUser(response.token, response.user)) ?? response;
}

export async function signInWithGoogle(role: Role): Promise<void> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }

  window.localStorage.setItem(PENDING_OAUTH_ROLE_KEY, role);

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getOAuthRedirectUrl(),
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error) {
    window.localStorage.removeItem(PENDING_OAUTH_ROLE_KEY);
    throw error;
  }
}

export async function signUpWithSupabase(payload: LoginPayload): Promise<LoginResponse | null> {
  if (!supabase || !isSupabaseConfigured) return null;

  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        role: payload.role,
        name: payload.email.split("@")[0],
      },
    },
  });

  if (error || !data.user) return null;

  const response = {
    token: data.session?.access_token ?? "",
    user: userFromSupabaseAuth(data.user, payload.role),
  };

  if (!response.token) return response;
  return (await getCurrentUser(response.token, response.user)) ?? response;
}

export async function getSupabaseSession(): Promise<LoginResponse | null> {
  if (!supabase || !isSupabaseConfigured) return null;

  const { data } = await supabase.auth.getSession();
  if (!data.session?.access_token || !data.session.user) return null;

  const metadata = data.session.user.user_metadata ?? {};
  const pendingRole = window.localStorage.getItem(PENDING_OAUTH_ROLE_KEY) as Role | null;
  const metadataRole = typeof metadata["role"] === "string" ? (metadata["role"] as Role) : undefined;
  const role =
    pendingRole && isEmailAllowedForRole(pendingRole, data.session.user.email ?? "")
      ? pendingRole
      : metadataRole ?? "citizen";

  if (pendingRole) {
    window.localStorage.removeItem(PENDING_OAUTH_ROLE_KEY);
    if (role === pendingRole && metadataRole !== role) {
      await supabase.auth.updateUser({
        data: {
          role,
          name:
            typeof metadata["name"] === "string"
              ? metadata["name"]
              : typeof metadata["full_name"] === "string"
                ? metadata["full_name"]
                : data.session.user.email?.split("@")[0] ?? "WasteWise User",
        },
      });
    }
  }

  const response = {
    token: data.session.access_token,
    user: userFromSupabaseAuth(data.session.user, role),
  };

  return (await getCurrentUser(response.token, response.user)) ?? response;
}

export async function getCurrentUser(token: string, fallback?: SessionUser): Promise<LoginResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-API-Key": API_KEY,
      },
    });

    if (!res.ok) return fallback ? { token, user: fallback } : null;
    const data = (await res.json()) as { user: { userId?: string; id?: string; name: string; email: string; role: Role } };

    return {
      token,
      user: {
        id: data.user.id ?? data.user.userId ?? null,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        demo: false,
      },
    };
  } catch {
    return fallback ? { token, user: fallback } : null;
  }
}

export async function loginUser(payload: LoginPayload): Promise<LoginResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) return null;
    return (await res.json()) as LoginResponse;
  } catch {
    return null;
  }
}

export async function logoutUser(token: string): Promise<void> {
  try {
    if (supabase) {
      await supabase.auth.signOut();
    }

    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-API-Key": API_KEY,
      },
    });
  } catch {
    // silent
  }
}

export function saveToken(token: string) {
  window.localStorage.setItem("wastewise.token", token);
}

export function getToken(): string | null {
  return window.localStorage.getItem("wastewise.token");
}

export function clearToken() {
  window.localStorage.removeItem("wastewise.token");
}
