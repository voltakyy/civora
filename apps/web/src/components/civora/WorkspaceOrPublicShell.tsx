"use client";

import React from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";

export function WorkspaceOrPublicShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return (
      <DashboardShell title={title} subtitle={subtitle} actions={actions}>
        {children}
      </DashboardShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F9]">
      <PublicNavbar />
      <main
        id="main-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}
