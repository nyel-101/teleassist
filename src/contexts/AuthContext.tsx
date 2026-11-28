import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppUser } from "../types";

const API_URL = "http://localhost:4000/api/v1";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  register: (data: { fullName: string; email: string; password: string; phone: string }) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("teleassist_user");
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch { localStorage.removeItem("teleassist_user"); }
    }
    setLoading(false);
  }, []);

  async function register(data: { fullName: string; email: string; password: string; phone: string }) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.message || "Registration failed.");
    localStorage.setItem("teleassist_token", body.accessToken);
    localStorage.setItem("teleassist_user", JSON.stringify(body.user));
    setUser(body.user);
  }

  async function login(email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.message || "Invalid email or password.");
    localStorage.setItem("teleassist_token", body.accessToken);
    localStorage.setItem("teleassist_user", JSON.stringify(body.user));
    setUser(body.user);
  }

  async function logout() {
    localStorage.removeItem("teleassist_token");
    localStorage.removeItem("teleassist_user");
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, register, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
