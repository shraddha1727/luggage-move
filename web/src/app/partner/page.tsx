"use client";

import { useCallback, useEffect, useState } from "react";
import RequireRole from "@/components/RequireRole";
import { StatusBadge } from "@/components/Timeline";
import { api, type Booking } from "@/lib/api";
import { NEXT_ACTION, areaName, rupee } from "@/lib/constants";

function JobCard({ job, action, onAction, busy }: { job: Booking; action?: string; onAction?: () => void; busy?: boolean }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold">
            {areaName(job.pickupArea)} → {areaName(job.dropArea)}
          </p>
          <p className="text-xs text-slate-500">
            {job.pickupDate} · {job.timeSlot} · {job.distanceKm} km
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-extrabold text-brand-700">{rupee(job.partnerEarning)}</p>
          <p className="text-[11px] text-slate-400">your earning</p>
        </div>
      </div>
      <div className="mt-3 space-y-1 text-sm text-slate-600">
        <p>
          <span className="font-semibold text-slate-400">FROM</span> {job.pickupAddress}
        </p>
        <p>
          <span className="font-semibold text-slate-400">TO</span> {job.dropAddress}
        </p>
        <p>
          {job.bagCount} × {job.bagSize} bag{job.bagCount > 1 ? "s" : ""}
          {job.notes ? ` · ${job.notes}` : ""}
        </p>
        {job.status !== "requested" && (
          <p className="text-xs">
            Customer: {job.customer.name}
            {job.customer.phone ? ` · ${job.customer.phone}` : ""}
          </p>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <StatusBadge status={job.status} />
          <span className="font-mono text-xs text-slate-400">{job.trackingCode}</span>
        </span>
        {action && onAction && (
          <button className="btn-primary py-2.5" disabled={busy} onClick={onAction}>
            {action}
          </button>
        )}
      </div>
    </div>
  );
}

function Jobs() {
  const [open, setOpen] = useState<Booking[]>([]);
  const [mine, setMine] = useState<Booking[]>([]);
  const [tab, setTab] = useState<"open" | "active" | "done">("open");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [o, m] = await Promise.all([api<{ jobs: Booking[] }>("/partner/jobs/open"), api<{ jobs: Booking[] }>("/partner/jobs/mine")]);
      setOpen(o.jobs);
      setMine(m.jobs);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(load, 15000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load]);

  async function run(id: string, path: "accept" | "advance") {
    setBusyId(id);
    setError(null);
    try {
      await api(`/partner/jobs/${id}/${path}`, { method: "POST" });
      if (path === "accept") setTab("active");
      await load();
    } catch (e) {
      setError((e as Error).message);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  const active = mine.filter((j) => ["assigned", "picked_up", "in_transit"].includes(j.status));
  const done = mine.filter((j) => j.status === "delivered" || j.status === "cancelled");
  const list = tab === "open" ? open : tab === "active" ? active : done;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Job board</h1>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/60 p-1 text-sm">
        {(
          [
            ["open", `Open (${open.length})`],
            ["active", `Active (${active.length})`],
            ["done", `Done (${done.length})`],
          ] as const
        ).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-lg py-2 font-semibold ${tab === k ? "bg-white shadow-sm" : "text-slate-500"}`}>
            {l}
          </button>
        ))}
      </div>
      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {list.length === 0 && <div className="card text-center text-sm text-slate-500">Nothing here right now.</div>}
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((j) => (
          <JobCard
            key={j.id}
            job={j}
            busy={busyId === j.id}
            action={tab === "open" ? "Accept job" : NEXT_ACTION[j.status]}
            onAction={tab === "done" ? undefined : () => run(j.id, tab === "open" ? "accept" : "advance")}
          />
        ))}
      </div>
    </div>
  );
}

export default function PartnerPage() {
  return (
    <RequireRole role="partner">
      <Jobs />
    </RequireRole>
  );
}
