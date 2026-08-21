import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEMO_CREDENTIALS,
  getSupabaseSession,
  getToken,
  loginUser,
  loginWithSupabase,
  logoutUser,
  saveToken,
  signInWithGoogle,
  signUpWithSupabase,
} from "@/services/authService";

export type Role = "citizen" | "authority" | "fleet" | "admin";

export type SessionUser = {
  id: string | null;
  name: string;
  email: string;
  role: Role;
  demo: boolean;
};

export const ROLE_LABEL: Record<Role, string> = {
  citizen: "Citizen",
  authority: "Authority",
  fleet: "Fleet Operator",
  admin: "Admin",
};

const DEMO_NAMES: Record<Role, string> = {
  citizen: "Ananya Rao",
  authority: "Ward Officer Mehta",
  fleet: "Driver R. Kapoor",
  admin: "System Administrator",
};

type AuthContextValue = {
  user: SessionUser | null;
  ready: boolean;
  login: (role: Role, email?: string, password?: string) => Promise<SessionUser>;
  signUp: (role: Role, email: string, password: string) => Promise<SessionUser>;
  googleSignIn: (role: Role) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  ready: false,
  login: async () => ({ id: null, name: "", email: "", role: "citizen", demo: true }),
  signUp: async () => ({ id: null, name: "", email: "", role: "citizen", demo: true }),
  googleSignIn: async () => {},
  logout: () => {},
});

const STORAGE_KEY = "wastewise.session";

function buildDemoUser(role: Role, email?: string): SessionUser {
  const trimmedEmail = (email ?? DEMO_CREDENTIALS[role].email).trim();
  return {
    id: null,
    role,
    name: DEMO_NAMES[role],
    email: trimmedEmail || `${role}@wastewise.city`,
    demo: true,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      const supabaseSession = await getSupabaseSession();
      if (mounted && supabaseSession) {
        setUser(supabaseSession.user);
        saveToken(supabaseSession.token);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(supabaseSession.user));
        setReady(true);
        return;
      }

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw && mounted) {
          const saved = JSON.parse(raw) as SessionUser;
          setUser(saved);
        }
      } catch {
        // ignore malformed session
      }

      if (mounted) setReady(true);
    }

    void restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (role: Role, email?: string, password?: string) => {
    const finalEmail = (email ?? DEMO_CREDENTIALS[role].email).trim().toLowerCase();

    const payload = {
      email: finalEmail,
      password: password ?? DEMO_CREDENTIALS[role].password,
      role,
    };

    const backendAttempt = password ? await loginWithSupabase(payload) : await loginUser(payload);

    if (backendAttempt) {
      const next: SessionUser = {
        id: backendAttempt.user.id ?? null,
        name: backendAttempt.user.name,
        email: backendAttempt.user.email,
        role: backendAttempt.user.role,
        demo: Boolean(backendAttempt.user.demo),
      };
      setUser(next);
      saveToken(backendAttempt.token);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    }

    if (password) {
      throw new Error("Invalid email or password.");
    }

    const fallback = buildDemoUser(role, finalEmail);
    setUser(fallback);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }, []);

  const signUp = useCallback(async (role: Role, email: string, password: string) => {
    const result = await signUpWithSupabase({
      email: email.trim().toLowerCase(),
      password,
      role,
    });

    if (!result) {
      throw new Error("Supabase sign up failed. Check credentials and Supabase email settings.");
    }

    setUser(result.user);
    if (result.token) saveToken(result.token);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.user));
    return result.user;
  }, []);

  const googleSignIn = useCallback(async (role: Role) => {
    await signInWithGoogle(role);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    window.localStorage.removeItem(STORAGE_KEY);
    const token = getToken();
    if (token) {
      void logoutUser(token);
    }
    window.localStorage.removeItem("wastewise.token");
  }, []);

  return <AuthContext.Provider value={{ user, ready, login, signUp, googleSignIn, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
