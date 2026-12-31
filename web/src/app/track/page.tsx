"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TrackSearch() {
  const router = useRouter();
  const [code, setCode] = useState("");
  return (
    <div className="card mx-auto mt-6 max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-extrabold">Track your bags</h1>
      <p className="text-sm text-slate-500">Enter the tracking code from your booking. No login needed.</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) router.push(`/track/${encodeURIComponent(code.trim().toUpperCase())}`);
        }}
      >
        <input className="input font-mono uppercase" placeholder="BW-XXXXXX" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-dark shrink-0">Track</button>
      </form>
      <p className="text-xs text-slate-400">Demo: BW-DEMO01 (delivered), BW-DEMO02 (in transit)</p>
    </div>
  );
}
