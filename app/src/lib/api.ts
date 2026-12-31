import { storage } from "./storage";

export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4001/api";
export const TOKEN_KEY = "bagwala_token";

let memToken: string | null = null;
export const setMemToken = (t: string | null) => {
  memToken = t;
};

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = memToken ?? (await storage.get(TOKEN_KEY));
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
    throw new Error(`Cannot reach server at ${API_URL}. Check EXPO_PUBLIC_API_URL.`);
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
  events: BookingEvent[];
  partner: { id: string; name: string; phone: string | null } | null;
  customer: { id: string; name: string; phone: string | null };
}
export interface Estimate {
  distanceKm: number;
  breakdown: { baseFee: number; distanceFee: number; bagFee: number };
  price: number;
  cabFare: number;
  savings: number;
  savingsPct: number;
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
export interface Earnings {
  total: number;
  pending: number;
  today: number;
  deliveredCount: number;
  activeCount: number;
  recent: { id: string; trackingCode: string; pickupArea: string; dropArea: string; bagCount: number; earning: number; deliveredAt: string }[];
}
