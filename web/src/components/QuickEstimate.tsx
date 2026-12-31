"use client";

import { useEffect, useState } from "react";
import { api, type Estimate } from "@/lib/api";
import { AREAS, BAG_SIZES } from "@/lib/constants";
import EstimateCard from "./EstimateCard";

export function useEstimate(pickupArea: string, dropArea: string, bagCount: number, bagSize: string) {
  const [est, setEst] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = !!pickupArea && !!dropArea && pickupArea !== dropArea;

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    const t = setTimeout(() => {
      setLoading(true);
      api<Estimate>("/estimate", { body: { pickupArea, dropArea, bagCount, bagSize } })
        .then((r) => alive && (setEst(r), setError(null)))
        .catch((e: Error) => alive && setError(e.message))
        .finally(() => alive && setLoading(false));
    }, 200);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [valid, pickupArea, dropArea, bagCount, bagSize]);

  return { est: valid ? est : null, loading: valid && loading, error };
}

export default function QuickEstimate() {
  const [from, setFrom] = useState("andheri");
  const [to, setTo] = useState("cst");
  const [count, setCount] = useState(2);
  const [size, setSize] = useState("medium");
  const { est, loading, error } = useEstimate(from, to, count, size);

  return (
    <div className="card space-y-4">
      <p className="font-bold">Quick price check</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">From</label>
          <select className="input" value={from} onChange={(e) => setFrom(e.target.value)}>
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">To</label>
          <select className="input" value={to} onChange={(e) => setTo(e.target.value)}>
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Bags</label>
          <input className="input" type="number" min={1} max={10} value={count} onChange={(e) => setCount(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} />
        </div>
        <div>
          <label className="label">Size</label>
          <select className="input" value={size} onChange={(e) => setSize(e.target.value)}>
            {BAG_SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : <EstimateCard est={est} loading={loading} />}
    </div>
  );
}
