"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import QuickEstimate from "@/components/QuickEstimate";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState("");

  const cta = user?.role === "partner" ? { href: "/partner", label: "Open job board" } : { href: user ? "/book" : "/signup", label: "Book a pickup" };

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">
            Now pooling across 12 Mumbai areas
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Your bags take the van.
            <br />
            <span className="text-brand-600">You take the local.</span>
          </h1>
          <p className="mt-4 max-w-md text-slate-600">
            Shifting PG, heading to the airport, or moving out of the hostel? Book a doorstep pickup. Your luggage rides a shared Bagwala van to the
            drop address, usually for half the cab fare.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={cta.href} className="btn-primary px-6">
              {cta.label}
            </Link>
            {!user && (
              <Link href="/signup?role=partner" className="btn-ghost">
                Drive with us
              </Link>
            )}
          </div>
          <form
            className="mt-8 flex max-w-md gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim()) router.push(`/track/${encodeURIComponent(code.trim().toUpperCase())}`);
            }}
          >
            <input className="input font-mono uppercase" placeholder="Tracking code, e.g. BW-DEMO02" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn-dark shrink-0">Track</button>
          </form>
        </div>
        <QuickEstimate />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { t: "1. Book in a minute", d: "Pick pickup and drop areas, number of bags and a 2-hour pickup slot." },
          { t: "2. We pick up", d: "A verified Bagwala partner collects your bags at your door and tags them." },
          { t: "3. Pooled delivery", d: "Bags share a van route with others heading the same way. Track live by code." },
        ].map((s) => (
          <div key={s.t} className="card">
            <p className="font-bold">{s.t}</p>
            <p className="mt-1 text-sm text-slate-600">{s.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
