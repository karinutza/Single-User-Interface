import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { User } from "../users/types";
import { login as apiLogin, logout as apiLogout } from "./api";
import { getUser } from "../users/api";
import { getCookie, deleteCookie } from "../../lib/utils";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handler = () => setUser(null);
    window.addEventListener('auth:sessionExpired', handler);
    return () => window.removeEventListener('auth:sessionExpired', handler);
  }, []);

  // Restore user session from cookie on mount
  useEffect(() => {
    const token = getCookie("accessToken");
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const payload = JSON.parse(atob(token.split(".")[1])) as {
        id: number;
        role: "admin" | "user";
        exp: number;
      };
      if (payload.exp * 1000 > Date.now()) {
        getUser(String(payload.id))
          .then(setUser)
          .catch(() => {
            setUser({
              id: String(payload.id),
              email: "",
              firstName: "",
              lastName: "",
              role: payload.role,
            });
          })
          .finally(() => setIsLoading(false));
      } else {
        deleteCookie("accessToken");
        deleteCookie("refreshToken");
        setIsLoading(false);
      }
    } catch {
      deleteCookie("accessToken");
      deleteCookie("refreshToken");
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const loggedInUser = await apiLogin(email, password);
    setUser(loggedInUser);
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
