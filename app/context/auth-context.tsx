'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearTokens, getAccessToken, setTokens } from "@/app/utils/utils";
import { signOutFirebase } from "@/app/utils/oauth";

export interface AuthUser {
  id?: number;
  email?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: string;
  isEmailVerified?: boolean;
  userType?: string;
  roles?: string[];
}

interface AuthContextType {
  isAuthenticated: boolean;
  isAuthReady: boolean;
  user: AuthUser | null;
  login: (accessToken: string, refreshToken?: string, user?: AuthUser) => void;
  logout: () => void;
}

const USER_STORAGE_KEY = "bv_auth_user";
export const AUTH_CHANGE_EVENT = "bv-auth-change";

const AuthContext = createContext<AuthContextType | null>(null);

function readStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  const syncAuthState = useCallback(() => {
    if (typeof window === "undefined") return;
    const token = getAccessToken();
    setIsAuthenticated(Boolean(token));
    setUser(token ? readStoredUser() : null);
    setIsAuthReady(true);
  }, []);

  useEffect(() => {
    syncAuthState();

    const handleAuthChange = () => syncAuthState();
    window.addEventListener("storage", handleAuthChange);
    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleAuthChange);
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    };
  }, [syncAuthState]);

  const login = useCallback(
    (accessToken: string, refreshToken = "", nextUser?: AuthUser) => {
      if (typeof window === "undefined") return;
      if (nextUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
      setTokens(accessToken, refreshToken);
      syncAuthState();
    },
    [syncAuthState]
  );

  const logout = useCallback(() => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(USER_STORAGE_KEY);
    clearTokens();
    syncAuthState();
    void signOutFirebase();
  }, [syncAuthState]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAuthReady,
        user,
        login,
        logout,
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
