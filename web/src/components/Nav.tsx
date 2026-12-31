"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <rect x="5" y="7" width="14" height="13" rx="2.5" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2M9 11v5M15 11v5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="text-lg">
        Bag<span className="text-brand-600">wala</span>
      </span>
    </Link>
  );
}

export default function Nav() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();

  const links =
    user?.role === "partner"
      ? [
          { href: "/partner", label: "Jobs" },
          { href: "/partner/earnings", label: "Earnings" },
        ]
      : user?.role === "customer"
        ? [
            { href: "/book", label: "Book" },
            { href: "/bookings", label: "My moves" },
          ]
        : [{ href: "/track", label: "Track" }];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 font-medium text-slate-600 hover:bg-slate-100 hover:text-ink">
              {l.label}
            </Link>
          ))}
          {ready &&
            (user ? (
              <button
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="rounded-lg px-3 py-2 font-medium text-slate-500 hover:bg-slate-100"
              >
                Log out
              </button>
            ) : (
              <Link href="/login" className="ml-1 rounded-lg bg-ink px-3 py-2 font-semibold text-white">
                Log in
              </Link>
            ))}
        </nav>
      </div>
    </header>
  );
}
