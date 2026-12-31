import { Suspense } from "react";
import TrackView from "./TrackView";

export default function TrackPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-400">Loading…</p>}>
      <TrackView />
    </Suspense>
  );
}
