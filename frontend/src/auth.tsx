import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
  } from "react";
  
  export interface AuthUser {
    id: string;
    email: string;
    createdAt: string;
  }
  
  interface AuthState {
    user: AuthUser | null;
    loading: boolean;
    signup: (email: string, password: string) => Promise<void>;
    signin: (email: string, password: string) => Promise<void>;
    signout: () => Promise<void>;
  }
  
  const AuthContext = createContext<AuthState | null>(null);
  
  async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);
    if (init?.body != null && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    const res = await fetch(url, {
      ...init,
      credentials: "include",
      headers,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) {
      throw new Error((data as { message?: string }).message ?? "Ошибка запроса");
    }
    return data as T;
  }
  
  export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      let cancelled = false;
      requestJson<{ user: AuthUser }>("/api/auth/me")
        .then((d) => {
          if (!cancelled) setUser(d.user);
        })
        .catch(() => {
          if (!cancelled) setUser(null);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, []);
  
    const signup = useCallback(async (email: string, password: string) => {
      const data = await requestJson<{ user: AuthUser }>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setUser(data.user);
    }, []);
  
    const signin = useCallback(async (email: string, password: string) => {
      const data = await requestJson<{ user: AuthUser }>("/api/auth/signin", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setUser(data.user);
    }, []);
  
    const signout = useCallback(async () => {
      try {
        await requestJson("/api/auth/signout", { method: "POST" });
      } finally {
        setUser(null);
      }
    }, []);
  
    const value = useMemo<AuthState>(
      () => ({ user, loading, signup, signin, signout }),
      [user, loading, signup, signin, signout],
    );
  
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
  }
  
  export function useAuth(): AuthState {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
  }