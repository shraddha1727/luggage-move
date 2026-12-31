"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import RequireRole from "@/components/RequireRole";
import Timeline, { StatusBadge } from "@/components/Timeline";
import { api, type Booking } from "@/lib/api";
import { areaName, rupee } from "@/lib/constants";

function Detail() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [payOpen, setPayOpen] = useState(search.get("pay") === "1");
  const [method, setMethod] = useState<"upi" | "card" | "cash">("upi");

  const load = useCallback(() => {
    api<{ booking: Booking }>(`/bookings/${id}`)
      .then((r) => setB(r.booking))
      .catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10000); // simple polling for live status
    return () => clearInterval(t);
  }, [load]);

  async function act(path: string, body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ booking: Booking }>(`/bookings/${id}/${path}`, { method: "POST", body });
      setB(r.booking);
      setPayOpen(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!b) return <p className="text-sm text-slate-400">{error ?? "Loading…"}</p>;
  const canCancel = ["requested", "assigned"].includes(b.status);
  const needsPay = b.paymentStatus === "pending" && b.status !== "cancelled";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/bookings" className="text-sm font-medium text-slate-500">
        ← My moves
      </Link>
      <div className="card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tracking code</p>
            <p className="font-mono text-xl font-bold">{b.trackingCode}</p>
          </div>
          <StatusBadge status={b.status} />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-400">PICKUP · {areaName(b.pickupArea).toUpperCase()}</p>
            <p className="mt-1 text-sm">{b.pickupAddress}</p>
            <p className="mt-1 text-xs text-slate-500">
              {b.pickupDate} · {b.timeSlot}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-400">DROP · {areaName(b.dropArea).toUpperCase()}</p>
            <p className="mt-1 text-sm">{b.dropAddress}</p>
            <p className="mt-1 text-xs text-slate-500">{b.distanceKm} km</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>
            {b.bagCount} × {b.bagSize} bag{b.bagCount > 1 ? "s" : ""}
          </span>
          <span>
            <b className="text-lg">{rupee(b.price)}</b>{" "}
            <span className="text-slate-400 line-through">{rupee(b.cabFare)} cab</span>{" "}
            <span className="font-semibold text-brand-700">saved {rupee(Math.max(0, b.cabFare - b.price))}</span>
          </span>
        </div>
        {b.partner && (
          <p className="mt-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
            Partner: <b>{b.partner.name}</b> {b.partner.phone && <span className="text-brand-700">· {b.partner.phone}</span>}
          </p>
        )}
        {b.notes && <p className="mt-3 text-sm text-slate-500">Note: {b.notes}</p>}
      </div>

      {needsPay && (
        <div className="card ring-2 ring-saffron">
          <p className="font-bold">Complete payment to confirm</p>
          <p className="text-sm text-slate-500">Partners only see paid bookings.</p>
          {payOpen ? (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(["upi", "card", "cash"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMethod(m)}
                    className={`rounded-xl py-3 text-sm font-semibold ring-1 ${method === m ? "bg-ink text-white ring-ink" : "ring-slate-200"}`}
                  >
                    {m === "upi" ? "UPI" : m === "card" ? "Card" : "Cash at pickup"}
                  </button>
                ))}
              </div>
              <button className="btn-primary w-full" disabled={busy} onClick={() => act("pay", { method })}>
                {busy ? "Processing…" : `Pay ${rupee(b.price)} (mock)`}
              </button>
              <p className="text-center text-xs text-slate-400">MOCK payment: no money moves.</p>
            </div>
          ) : (
            <button className="btn-primary mt-3 w-full" onClick={() => setPayOpen(true)}>
              Pay {rupee(b.price)}
            </button>
          )}
        </div>
      )}
      {b.paymentStatus !== "pending" && (
        <p className="text-center text-xs text-slate-400">
          Payment {b.paymentStatus} · ref {b.paymentRef}
        </p>
      )}

      <div className="card">
        <p className="mb-4 font-bold">Status</p>
        <Timeline status={b.status} events={b.events} />
      </div>

      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="flex gap-2">
        <Link href={`/track/${b.trackingCode}`} className="btn-ghost flex-1">
          Public tracking link
        </Link>
        {canCancel && (
          <button
            className="btn-danger flex-1"
            disabled={busy}
            onClick={() => {
              if (confirm("Cancel this move?")) act("cancel");
            }}
          >
            Cancel move
          </button>
        )}
      </div>
    </div>
  );
}

export default function BookingDetail() {
  return (
    <RequireRole role="customer">
      <Detail />
    </RequireRole>
  );
}
