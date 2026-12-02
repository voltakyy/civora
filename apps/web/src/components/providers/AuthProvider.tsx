"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { OrganizationMember, User } from "@/lib/types";

interface AuthState {
  user: User | null;
  memberships: OrganizationMember[];
  unreadNotifications: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; password: string; full_name: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [memberships, setMemberships] = useState<OrganizationMember[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await apiFetch<{
        user: User;
        memberships: OrganizationMember[];
        unread_notifications: number;
      }>("/api/v1/auth/me");
      setUser(res.data.user);
      setMemberships(res.data.memberships || []);
      setUnreadNotifications(res.data.unread_notifications || 0);
    } catch {
      setUser(null);
      setMemberships([]);
      setUnreadNotifications(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{
      access_token: string;
      user: User;
      memberships: OrganizationMember[];
      unread_notifications: number;
    }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (typeof window !== "undefined" && res.data.access_token) {
      window.localStorage.setItem("civora_access_token", res.data.access_token);
    }
    setUser(res.data.user);
    setMemberships(res.data.memberships || []);
    setUnreadNotifications(res.data.unread_notifications || 0);
  };

  const register = async (payload: { email: string; password: string; full_name: string; phone?: string }) => {
    const res = await apiFetch<{
      access_token: string;
      user: User;
      memberships: OrganizationMember[];
      unread_notifications: number;
    }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (typeof window !== "undefined" && res.data.access_token) {
      window.localStorage.setItem("civora_access_token", res.data.access_token);
    }
    setUser(res.data.user);
    setMemberships(res.data.memberships || []);
    setUnreadNotifications(res.data.unread_notifications || 0);
  };

  const logout = async () => {
    try {
      await apiFetch("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // ignore network error on logout
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("civora_access_token");
    }
    setUser(null);
    setMemberships([]);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        memberships,
        unreadNotifications,
        loading,
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
