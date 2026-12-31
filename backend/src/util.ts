import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: err.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "),
      issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  // body-parser errors (malformed JSON, payload too large, bad encoding...) carry a 4xx status
  if (err && typeof err === "object") {
    const e = err as { type?: string; status?: number; statusCode?: number; expose?: boolean; message?: string };
    if (e.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
    const status = e.status ?? e.statusCode;
    if (typeof status === "number" && status >= 400 && status < 500) {
      return res.status(status).json({ error: e.expose && e.message ? e.message : "Bad request" });
    }
  }
  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
}

export function publicUser(u: { id: string; email: string; name: string; role: string; phone: string | null }) {
  return { id: u.id, email: u.email, name: u.name, role: u.role, phone: u.phone };
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Calendar date (YYYY-MM-DD) in India Standard Time for the given instant. */
export function istDate(d: Date = new Date()) {
  return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** True if s is a real calendar date in YYYY-MM-DD form (rejects 2020-99-99, 2025-02-30, ...). */
export function isRealDate(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}
