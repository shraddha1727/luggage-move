"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/api";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState<Role>(params.get("role") === "partner" ? "partner" : "customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const u = mode === "login" ? await login(email, password) : await signup({ name, email, password, phone: phone || undefined, role });
      router.push(u.role === "partner" ? "/partner" : "/bookings");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function demo(r: Role) {
    setBusy(true);
    setError(null);
    try {
      const u = await login(r === "partner" ? "partner@demo.com" : "customer@demo.com", "password123");
      router.push(u.role === "partner" ? "/partner" : "/bookings");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card space-y-5 p-6">
        <div>
          <h1 className="text-2xl font-extrabold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-slate-500">{mode === "login" ? "Log in to book or deliver moves." : "Book moves, or join as a delivery partner."}</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" && (
            <>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                {(["customer", "partner"] as Role[]).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setRole(r)}
                    className={`rounded-lg py-2 text-sm font-semibold transition ${role === r ? "bg-white shadow-sm" : "text-slate-500"}`}
                  >
                    {r === "customer" ? "I'm moving bags" : "I'm a partner"}
                  </button>
                ))}
              </div>
              <div>
                <label className="label">Full name</label>
                <input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Riya Sharma" />
              </div>
              <div>
                <label className="label">Phone (optional)</label>
                <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxx xxxxx" />
              </div>
            </>
          )}
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          </div>
          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        {mode === "login" && (
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <p className="text-center text-xs font-semibold uppercase tracking-wide text-slate-400">Try a demo account</p>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-ghost" disabled={busy} onClick={() => demo("customer")}>
                Demo customer
              </button>
              <button className="btn-ghost" disabled={busy} onClick={() => demo("partner")}>
                Demo partner
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-sm text-slate-500">
          {mode === "login" ? (
            <>
              New here?{" "}
              <Link href="/signup" className="font-semibold text-brand-700">
                Sign up
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand-700">
                Log in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
