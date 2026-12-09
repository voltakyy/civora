"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
  CivoraRoleId,
  CivoraRoleMeta,
  DEFAULT_RBAC_MATRIX,
  RbacCapabilityKey,
  RbacMatrix,
  appendRbacAuditLog,
  canRole,
  deriveRoleId,
  getRoleMeta,
  loadRbacMatrix,
} from "@/lib/rbac";
import { OrganizationMember, User } from "@/lib/types";

interface AuthState {
  user: User | null;
  memberships: OrganizationMember[];
  unreadNotifications: number;
  loading: boolean;
  roleId: CivoraRoleId;
  roleMeta: CivoraRoleMeta;
  rbacMatrix: RbacMatrix;
  can: (cap: RbacCapabilityKey) => boolean;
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
  const [rbacMatrix, setRbacMatrix] = useState<RbacMatrix>(DEFAULT_RBAC_MATRIX);

  useEffect(() => {
    setRbacMatrix(loadRbacMatrix());
    const onMatrixChange = () => setRbacMatrix(loadRbacMatrix());
    window.addEventListener("civora-rbac-updated", onMatrixChange);
    return () => window.removeEventListener("civora-rbac-updated", onMatrixChange);
  }, []);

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
    const nextUser = res.data.user;
    const nextMem = res.data.memberships || [];
    setUser(nextUser);
    setMemberships(nextMem);
    setUnreadNotifications(res.data.unread_notifications || 0);
    const derived = getRoleMeta(deriveRoleId(nextUser, nextMem));
    appendRbacAuditLog(`${nextUser.full_name} (${derived.title})`, "Autentikasi sesi masuk ruang kerja", "Diizinkan");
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
    const prevUser = user;
    const prevRole = getRoleMeta(deriveRoleId(user, memberships));
    try {
      await apiFetch("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // ignore network error on logout
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("civora_access_token");
    }
    if (prevUser) {
      appendRbacAuditLog(`${prevUser.full_name} (${prevRole.title})`, "Keluar dari sesi ruang kerja", "Diizinkan");
    }
    setUser(null);
    setMemberships([]);
    setUnreadNotifications(0);
  };

  const roleId = deriveRoleId(user, memberships);
  const roleMeta = getRoleMeta(roleId);
  const can = useCallback(
    (cap: RbacCapabilityKey) => canRole(roleId, cap, rbacMatrix),
    [roleId, rbacMatrix]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        memberships,
        unreadNotifications,
        loading,
        roleId,
        roleMeta,
        rbacMatrix,
        can,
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
