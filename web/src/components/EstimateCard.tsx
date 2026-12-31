import type { Estimate } from "@/lib/api";
import { rupee } from "@/lib/constants";

export default function EstimateCard({ est, loading }: { est: Estimate | null; loading?: boolean }) {
  if (!est) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
        {loading ? "Calculating…" : "Pick two different areas to see your price"}
      </div>
    );
  }
  return (
    <div className={`overflow-hidden rounded-2xl bg-brand-900 text-white transition ${loading ? "opacity-70" : ""}`}>
      <div className="p-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-brand-100/80">Bagwala pooled van</p>
            <p className="mt-1 text-4xl font-extrabold">{rupee(est.price)}</p>
          </div>
          <div className="text-right text-sm text-brand-100/80">
            <p>{est.distanceKm} km</p>
            <p>~{est.etaHours} hrs door-to-door</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl bg-white/10 p-2">
            <p className="text-brand-100/70">Base</p>
            <p className="font-semibold">{rupee(est.breakdown.baseFee)}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-2">
            <p className="text-brand-100/70">Distance</p>
            <p className="font-semibold">{rupee(est.breakdown.distanceFee)}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-2">
            <p className="text-brand-100/70">Bags</p>
            <p className="font-semibold">{rupee(est.breakdown.bagFee)}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between bg-saffron px-5 py-3 text-ink">
        <p className="text-sm">
          Cab estimate <span className="line-through opacity-70">{rupee(est.cabFare)}</span>
        </p>
        <p className="text-sm font-extrabold">
          You save {rupee(est.savings)} ({est.savingsPct}%)
        </p>
      </div>
    </div>
  );
}
