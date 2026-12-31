// Seeded Mumbai areas with approximate coordinates.
// MOCK: no real maps API. Road distance = straight-line (haversine) x ROAD_FACTOR.
export const AREAS = [
  { id: "andheri", name: "Andheri", lat: 19.1197, lng: 72.8468 },
  { id: "bandra", name: "Bandra", lat: 19.0596, lng: 72.8295 },
  { id: "dadar", name: "Dadar", lat: 19.0178, lng: 72.8478 },
  { id: "cst", name: "CST", lat: 18.9398, lng: 72.8355 },
  { id: "thane", name: "Thane", lat: 19.2183, lng: 72.9781 },
  { id: "powai", name: "Powai", lat: 19.1176, lng: 72.906 },
  { id: "navi-mumbai", name: "Navi Mumbai", lat: 19.033, lng: 73.0297 },
  { id: "borivali", name: "Borivali", lat: 19.2307, lng: 72.8567 },
  { id: "colaba", name: "Colaba", lat: 18.9067, lng: 72.8147 },
  { id: "kurla", name: "Kurla", lat: 19.0726, lng: 72.8845 },
  { id: "goregaon", name: "Goregaon", lat: 19.1663, lng: 72.8526 },
  { id: "chembur", name: "Chembur", lat: 19.0522, lng: 72.9005 },
] as const;

export type AreaId = (typeof AREAS)[number]["id"];
export const AREA_IDS = AREAS.map((a) => a.id) as [AreaId, ...AreaId[]];

export const BAG_SIZES = ["small", "medium", "large"] as const;
export type BagSize = (typeof BAG_SIZES)[number];

export const TIME_SLOTS = ["07:00-09:00", "09:00-11:00", "11:00-13:00", "13:00-15:00", "15:00-17:00", "17:00-19:00", "19:00-21:00"];

export const STATUS_FLOW = ["requested", "assigned", "picked_up", "in_transit", "delivered"] as const;

const ROAD_FACTOR = 1.35;
export const RATES = {
  baseFee: 49, // per booking (pooled van)
  perKm: 6, // pooled van share per km
  perBag: { small: 20, medium: 35, large: 55 } as Record<BagSize, number>,
  partnerShare: 0.7,
  // Estimated app-cab fare (bigger car for bulky loads). Rough Mumbai rates.
  cab: { base: 60, perKm: 22, minFare: 150, largeLoadMultiplier: 1.35 },
};

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function areaById(id: string) {
  return AREAS.find((a) => a.id === id);
}

export function distanceKm(from: AreaId, to: AreaId) {
  if (from === to) return 4;
  const a = areaById(from)!;
  const b = areaById(to)!;
  return Math.round(haversineKm(a, b) * ROAD_FACTOR * 10) / 10;
}

export function estimate(from: AreaId, to: AreaId, bagCount: number, bagSize: BagSize) {
  const km = distanceKm(from, to);
  const distanceFee = Math.round(km * RATES.perKm);
  const bagFee = RATES.perBag[bagSize] * bagCount;
  const price = RATES.baseFee + distanceFee + bagFee;
  const bulky = bagSize === "large" || bagCount > 3;
  let cabFare = Math.max(RATES.cab.minFare, RATES.cab.base + km * RATES.cab.perKm);
  if (bulky) cabFare *= RATES.cab.largeLoadMultiplier;
  cabFare = Math.round(cabFare);
  const savings = Math.max(0, cabFare - price);
  return {
    from,
    to,
    distanceKm: km,
    breakdown: { baseFee: RATES.baseFee, distanceFee, bagFee, perBag: RATES.perBag[bagSize] },
    price,
    cabFare,
    savings,
    savingsPct: cabFare > 0 ? Math.round((savings / cabFare) * 100) : 0,
    partnerEarning: Math.round(price * RATES.partnerShare),
    etaHours: km < 15 ? "2-3" : km < 30 ? "3-4" : "4-6",
  };
}

export function trackingCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `BW-${s}`;
}
