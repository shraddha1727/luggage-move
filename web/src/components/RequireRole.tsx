"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/api";

export default function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="py-20 text-center text-sm text-slate-400">Loading…</div>;
  if (!user || user.role !== role) {
    return (
      <div className="card mx-auto mt-10 max-w-md text-center">
        <p className="text-lg font-bold">{user ? "Wrong account type" : "Please log in"}</p>
        <p className="mt-1 text-sm text-slate-500">
          This page is for {role === "partner" ? "Bagwala partners (drivers)" : "customers"}.
          {user ? ` You are logged in as a ${user.role}.` : ""}
        </p>
        <Link href="/login" className="btn-primary mt-5 w-full">
          {user ? "Switch account" : "Log in"}
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
