"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import type { AppState, Role, User } from "@/lib/sathchalo";

export function PageLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="loading-wrap">
      <div className="spinner-box">
        <div className="spinner" />
        <span>{label}</span>
      </div>
    </div>
  );
}

export function useRequireRole(role: Role): { state: AppState | null; user: User | null } {
  const { state, hydrated } = useAppState();
  const router = useRouter();

  const user =
    hydrated && state?.session?.role === role
      ? state.users.find((u) => u.id === state.session!.userId) ?? null
      : null;

  useEffect(() => {
    if (!hydrated) return;
    if (!state?.session) {
      router.replace("/login");
      return;
    }
    if (state.session.role !== role) {
      router.replace(state.session.role === "driver" ? "/driver/dashboard" : "/search");
    }
  }, [hydrated, state, role, router]);

  return { state: user && state ? state : null, user };
}
