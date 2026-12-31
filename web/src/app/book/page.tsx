"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import RequireRole from "@/components/RequireRole";
import EstimateCard from "@/components/EstimateCard";
import { useEstimate } from "@/components/QuickEstimate";
import { api, type Booking } from "@/lib/api";
import { AREAS, BAG_SIZES, TIME_SLOTS, areaName } from "@/lib/constants";

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function BookForm() {
  const router = useRouter();
  const [pickupArea, setPickupArea] = useState("bandra");
  const [dropArea, setDropArea] = useState("thane");
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");
  const [bagCount, setBagCount] = useState(2);
  const [bagSize, setBagSize] = useState("medium");
  const [pickupDate, setPickupDate] = useState(tomorrow());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { est, loading } = useEstimate(pickupArea, dropArea, bagCount, bagSize);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ booking: Booking }>("/bookings", {
        body: { pickupArea, dropArea, pickupAddress, dropAddress, bagCount, bagSize, pickupDate, timeSlot, notes: notes || undefined },
      });
      router.push(`/bookings/${r.booking.id}?pay=1`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const areaSelect = (value: string, set: (v: string) => void) => (
    <select className="input" value={value} onChange={(e) => set(e.target.value)}>
      {AREAS.map((a) => (
        <option key={a.id} value={a.id}>
          {a.name}
        </option>
      ))}
    </select>
  );

  return (
    <form onSubmit={submit} className="grid gap-6 md:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <h1 className="text-2xl font-extrabold">Book a luggage pickup</h1>

        <div className="card space-y-4">
          <p className="font-bold">Route</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Pickup area</label>
              {areaSelect(pickupArea, setPickupArea)}
            </div>
            <div>
              <label className="label">Drop area</label>
              {areaSelect(dropArea, setDropArea)}
            </div>
          </div>
          {pickupArea === dropArea && <p className="text-sm text-amber-700">Pickup and drop areas must be different.</p>}
          <div>
            <label className="label">Pickup address in {areaName(pickupArea)}</label>
            <input className="input" required minLength={3} value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} placeholder="Flat, building, street" />
          </div>
          <div>
            <label className="label">Drop address in {areaName(dropArea)}</label>
            <input className="input" required minLength={3} value={dropAddress} onChange={(e) => setDropAddress(e.target.value)} placeholder="Flat, building, street" />
          </div>
        </div>

        <div className="card space-y-4">
          <p className="font-bold">Bags</p>
          <div className="grid grid-cols-3 gap-2">
            {BAG_SIZES.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => setBagSize(s.id)}
                className={`rounded-xl p-3 text-left ring-1 transition ${bagSize === s.id ? "bg-brand-50 ring-2 ring-brand-500" : "ring-slate-200 hover:bg-slate-50"}`}
              >
                <p className="text-sm font-bold">{s.label}</p>
                <p className="text-xs text-slate-500">{s.hint}</p>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Number of bags</span>
            <div className="flex items-center gap-3">
              <button type="button" className="btn-ghost h-10 w-10 p-0" onClick={() => setBagCount(Math.max(1, bagCount - 1))}>
                −
              </button>
              <span className="w-6 text-center text-lg font-bold">{bagCount}</span>
              <button type="button" className="btn-ghost h-10 w-10 p-0" onClick={() => setBagCount(Math.min(10, bagCount + 1))}>
                +
              </button>
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <p className="font-bold">Pickup time</p>
          <div>
            <label className="label">Date</label>
            <input className="input" type="date" required min={new Date().toISOString().slice(0, 10)} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setTimeSlot(s)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${timeSlot === s ? "bg-ink text-white ring-ink" : "ring-slate-200 hover:bg-slate-50"}`}
              >
                {s.replace("-", " – ")}
              </button>
            ))}
          </div>
          <div>
            <label className="label">Notes for partner (optional)</label>
            <textarea className="input" rows={2} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. 3rd floor, no lift" />
          </div>
        </div>
      </div>

      <aside className="space-y-3 md:sticky md:top-20 md:self-start">
        <EstimateCard est={est} loading={loading} />
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <button className="btn-primary w-full py-4 text-base" disabled={busy || !est || pickupArea === dropArea}>
          {busy ? "Booking…" : "Continue to payment"}
        </button>
        <p className="text-center text-xs text-slate-500">Free cancellation until pickup.</p>
      </aside>
    </form>
  );
}

export default function BookPage() {
  return (
    <RequireRole role="customer">
      <BookForm />
    </RequireRole>
  );
}
