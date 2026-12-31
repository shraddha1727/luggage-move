import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { TOKEN_KEY, api, setMemToken, type Role, type User } from "./api";
import { storage } from "./storage";

interface AuthState {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (d: { name: string; email: string; password: string; phone?: string; role: Role }) => Promise<User>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const t = await storage.get(TOKEN_KEY);
        if (t) {
          setMemToken(t);
          const r = await api<{ user: User }>("/auth/me");
          setUser(r.user);
        }
      } catch {
        setMemToken(null);
        await storage.remove(TOKEN_KEY);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const save = async (token: string, u: User) => {
    setMemToken(token);
    await storage.set(TOKEN_KEY, token);
    setUser(u);
    return u;
  };

  const login = useCallback(async (email: string, password: string) => {
    const r = await api<{ token: string; user: User }>("/auth/login", { body: { email, password } });
    return save(r.token, r.user);
  }, []);

  const signup = useCallback(async (d: { name: string; email: string; password: string; phone?: string; role: Role }) => {
    const r = await api<{ token: string; user: User }>("/auth/signup", { body: d });
    return save(r.token, r.user);
  }, []);

  const logout = useCallback(async () => {
    setMemToken(null);
    await storage.remove(TOKEN_KEY);
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, ready, login, signup, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}
