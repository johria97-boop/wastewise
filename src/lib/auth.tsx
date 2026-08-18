import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "citizen" | "authority" | "fleet" | "admin";

export type SessionUser = {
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
  login: (role: Role, email?: string) => SessionUser;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  ready: false,
  login: () => ({ name: "", email: "", role: "citizen", demo: true }),
  logout: () => {},
});

const STORAGE_KEY = "wastewise.session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw) as SessionUser);
    } catch {
      /* ignore malformed session */
    }
    setReady(true);
  }, []);

  const login = useCallback((role: Role, email?: string) => {
    const next: SessionUser = {
      role,
      name: DEMO_NAMES[role],
      email: email?.trim() || `${role}@wastewise.city`,
      demo: !email,
    };
    setUser(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  return <AuthContext.Provider value={{ user, ready, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
