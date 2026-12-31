"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Timeline, { StatusBadge } from "@/components/Timeline";
import { api, type Tracking } from "@/lib/api";
import { areaName } from "@/lib/constants";

export default function TrackView() {
  const { code } = useParams<{ code: string }>();
  const [t, setT] = useState<Tracking | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = () =>
      api<{ tracking: Tracking }>(`/track/${encodeURIComponent(decodeURIComponent(code))}`)
        .then((r) => (setT(r.tracking), setError(null)))
        .catch((e: Error) => setError(e.message));
    load();
    const i = setInterval(load, 10000);
    return () => clearInterval(i);
  }, [code]);

  if (error && !t)
    return (
      <div className="card mx-auto mt-6 max-w-md text-center">
        <p className="font-bold">{error}</p>
        <Link href="/track" className="btn-ghost mt-4">
          Try another code
        </Link>
      </div>
    );
  if (!t) return <p className="text-sm text-slate-400">Loading…</p>;

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="overflow-hidden rounded-2xl bg-brand-900 p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="font-mono text-sm text-brand-100/80">{t.trackingCode}</p>
          <StatusBadge status={t.status} />
        </div>
        <p className="mt-3 text-2xl font-extrabold">
          {areaName(t.pickupArea)} → {areaName(t.dropArea)}
        </p>
        <p className="mt-1 text-sm text-brand-100/80">
          {t.bagCount} {t.bagSize} bag{t.bagCount > 1 ? "s" : ""} · pickup {t.pickupDate}, {t.timeSlot}
        </p>
        {t.partnerName && <p className="mt-3 text-sm">Handled by {t.partnerName}</p>}
      </div>
      <div className="card">
        <Timeline status={t.status} events={t.events} />
      </div>
      <p className="text-center text-xs text-slate-400">Updates every 10 seconds</p>
    </div>
  );
}
