"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import api from "./api";
import { jwtDecode } from "jwt-decode";

interface User {
  user_id: number;
  name: string;
  email: string;
  role: string;
  branch: number | null;
  branch_name: string | null;
}

interface Tokens {
  access: string;
  refresh: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const tokens = localStorage.getItem("tokens");
    if (stored && tokens) {
      const decoded: any = jwtDecode(JSON.parse(tokens).access);
      if (decoded.exp * 1000 > Date.now()) {
        setUser(JSON.parse(stored));
      } else {
        localStorage.removeItem("tokens");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login/", { email, password });
    const tokens: Tokens = {
      access: res.data.access,
      refresh: res.data.refresh,
    };
    localStorage.setItem("tokens", JSON.stringify(tokens));

    // Decode user info from token
    const decoded: any = jwtDecode(tokens.access);
    const userRes = await api.get("/users/me/");
    const userData = userRes.data;
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("tokens");
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);