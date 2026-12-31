import { Suspense } from "react";
import BookingDetail from "./BookingDetail";

export default function BookingPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-400">Loading…</p>}>
      <BookingDetail />
    </Suspense>
  );
}
