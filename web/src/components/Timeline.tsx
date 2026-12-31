import { STATUS_FLOW, STATUS_LABEL } from "@/lib/constants";
import type { BookingEvent } from "@/lib/api";

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    requested: "bg-amber-50 text-amber-700 ring-amber-200",
    assigned: "bg-sky-50 text-sky-700 ring-sky-200",
    picked_up: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    in_transit: "bg-violet-50 text-violet-700 ring-violet-200",
    delivered: "bg-brand-50 text-brand-700 ring-brand-100",
    cancelled: "bg-slate-100 text-slate-500 ring-slate-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${styles[status] ?? styles.cancelled}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export default function Timeline({ status, events }: { status: string; events: BookingEvent[] }) {
  const currentIdx = STATUS_FLOW.indexOf(status as (typeof STATUS_FLOW)[number]);
  const at = (s: string) => events.find((e) => e.status === s && e.note !== null && !e.note.startsWith("Payment"))?.createdAt;

  if (status === "cancelled") {
    const ev = events.find((e) => e.status === "cancelled");
    return (
      <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
        <p className="font-semibold text-slate-800">This move was cancelled</p>
        {ev?.note && <p className="mt-1">{ev.note}</p>}
      </div>
    );
  }

  return (
    <ol className="relative">
      {STATUS_FLOW.map((s, i) => {
        const done = i <= currentIdx;
        const current = i === currentIdx;
        const time = at(s);
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {i < STATUS_FLOW.length - 1 && (
              <span className={`absolute left-[11px] top-6 h-[calc(100%-12px)] w-0.5 ${i < currentIdx ? "bg-brand-500" : "bg-slate-200"}`} />
            )}
            <span
              className={`relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                done ? "bg-brand-600 text-white" : "bg-white text-slate-400 ring-2 ring-slate-200"
              } ${current ? "ring-4 ring-brand-100" : ""}`}
            >
              {done ? "✓" : i + 1}
            </span>
            <div className="min-w-0">
              <p className={`text-sm font-semibold ${done ? "text-ink" : "text-slate-400"}`}>{STATUS_LABEL[s]}</p>
              {time && (
                <p className="text-xs text-slate-500">
                  {new Date(time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
