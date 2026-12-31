"use client";

import { useEffect, useState } from "react";
import RequireRole from "@/components/RequireRole";
import { api } from "@/lib/api";
import { areaName, rupee } from "@/lib/constants";

interface Earnings {
  total: number;
  pending: number;
  today: number;
  deliveredCount: number;
  activeCount: number;
  recent: { id: string; trackingCode: string; pickupArea: string; dropArea: string; bagCount: number; earning: number; deliveredAt: string }[];
}

function EarningsView() {
  const [e, setE] = useState<Earnings | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Earnings>("/partner/earnings")
      .then(setE)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (!e) return <p className="text-sm text-slate-400">{error ?? "Loading…"}</p>;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Earnings</h1>
      <div className="rounded-2xl bg-brand-900 p-5 text-white">
        <p className="text-xs uppercase tracking-wider text-brand-100/80">Total earned</p>
        <p className="mt-1 text-4xl font-extrabold">{rupee(e.total)}</p>
        <p className="mt-1 text-sm text-brand-100/80">{e.deliveredCount} deliveries completed</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="text-xs font-semibold uppercase text-slate-400">Today</p>
          <p className="text-2xl font-extrabold">{rupee(e.today)}</p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase text-slate-400">In progress</p>
          <p className="text-2xl font-extrabold">{rupee(e.pending)}</p>
          <p className="text-xs text-slate-500">{e.activeCount} active job(s)</p>
        </div>
      </div>
      <div className="card">
        <p className="mb-3 font-bold">Recent deliveries</p>
        {e.recent.length === 0 && <p className="text-sm text-slate-500">No deliveries yet.</p>}
        <ul className="divide-y divide-slate-100">
          {e.recent.map((r) => (
            <li key={r.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-semibold">
                  {areaName(r.pickupArea)} → {areaName(r.dropArea)}
                </p>
                <p className="text-xs text-slate-500">
                  {r.trackingCode} · {r.bagCount} bag(s) · {new Date(r.deliveredAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <span className="font-bold text-brand-700">+{rupee(r.earning)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-center text-xs text-slate-400">Partners keep 70% of each booking. Payouts are mocked.</p>
    </div>
  );
}

export default function EarningsPage() {
  return (
    <RequireRole role="partner">
      <EarningsView />
    </RequireRole>
  );
}
