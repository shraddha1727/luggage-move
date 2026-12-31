export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001/api";

const TOKEN_KEY = "bagwala_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => window.localStorage.setItem(TOKEN_KEY, t),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: opts.method ?? (opts.body ? "POST" : "GET"),
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the Bagwala server. Is the backend running on :4001?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export type Role = "customer" | "partner";
export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone: string | null;
}

export interface BookingEvent {
  id?: string;
  status: string;
  note: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  trackingCode: string;
  pickupArea: string;
  dropArea: string;
  pickupAddress: string;
  dropAddress: string;
  bagCount: number;
  bagSize: string;
  pickupDate: string;
  timeSlot: string;
  distanceKm: number;
  price: number;
  cabFare: number;
  partnerEarning: number;
  notes: string | null;
  status: string;
  paymentStatus: string;
  paymentRef: string | null;
  createdAt: string;
  events: BookingEvent[];
  partner: { id: string; name: string; phone: string | null } | null;
  customer: { id: string; name: string; phone: string | null };
}

export interface Estimate {
  distanceKm: number;
  breakdown: { baseFee: number; distanceFee: number; bagFee: number; perBag: number };
  price: number;
  cabFare: number;
  savings: number;
  savingsPct: number;
  partnerEarning: number;
  etaHours: string;
}

export interface Tracking {
  trackingCode: string;
  status: string;
  pickupArea: string;
  dropArea: string;
  bagCount: number;
  bagSize: string;
  pickupDate: string;
  timeSlot: string;
  partnerName: string | null;
  events: BookingEvent[];
}
