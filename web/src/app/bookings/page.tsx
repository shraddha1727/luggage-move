"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireRole from "@/components/RequireRole";
import { StatusBadge } from "@/components/Timeline";
import { api, type Booking } from "@/lib/api";
import { areaName, rupee } from "@/lib/constants";

function MyBookings() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ bookings: Booking[] }>("/bookings")
      .then((r) => setBookings(r.bookings))
      .catch((e: Error) => setError(e.message));
  }, []);

  const saved = bookings?.filter((b) => b.status !== "cancelled").reduce((s, b) => s + Math.max(0, b.cabFare - b.price), 0) ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">My moves</h1>
        <Link href="/book" className="btn-primary">
          + New move
        </Link>
      </div>
      {saved > 0 && (
        <div className="rounded-2xl bg-saffron/15 p-4 text-sm ring-1 ring-saffron/40">
          You have saved <b>{rupee(saved)}</b> vs cabs with Bagwala so far.
        </div>
      )}
      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {!bookings && !error && <p className="text-sm text-slate-400">Loading…</p>}
      {bookings?.length === 0 && (
        <div className="card text-center text-sm text-slate-500">
          No moves yet.{" "}
          <Link href="/book" className="font-semibold text-brand-700">
            Book your first pickup
          </Link>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {bookings?.map((b) => (
          <Link key={b.id} href={`/bookings/${b.id}`} className="card block transition hover:ring-brand-500">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold">
                  {areaName(b.pickupArea)} → {areaName(b.dropArea)}
                </p>
                <p className="text-xs text-slate-500">
                  {b.pickupDate} · {b.timeSlot} · {b.bagCount} {b.bagSize} bag{b.bagCount > 1 ? "s" : ""}
                </p>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="font-mono text-xs text-slate-400">{b.trackingCode}</span>
              <span className="text-right">
                <span className="text-lg font-extrabold">{rupee(b.price)}</span>
                {b.paymentStatus === "pending" && b.status !== "cancelled" && <span className="ml-2 text-xs font-semibold text-amber-600">Unpaid</span>}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <RequireRole role="customer">
      <MyBookings />
    </RequireRole>
  );
}
