// Mirrors backend/src/pricing.ts. Prices always come from the API.
export const AREAS = [
  { id: "andheri", name: "Andheri" },
  { id: "bandra", name: "Bandra" },
  { id: "dadar", name: "Dadar" },
  { id: "cst", name: "CST" },
  { id: "thane", name: "Thane" },
  { id: "powai", name: "Powai" },
  { id: "navi-mumbai", name: "Navi Mumbai" },
  { id: "borivali", name: "Borivali" },
  { id: "colaba", name: "Colaba" },
  { id: "kurla", name: "Kurla" },
  { id: "goregaon", name: "Goregaon" },
  { id: "chembur", name: "Chembur" },
];
export const areaName = (id: string) => AREAS.find((a) => a.id === id)?.name ?? id;

export const BAG_SIZES = [
  { id: "small", label: "Small", hint: "Backpack" },
  { id: "medium", label: "Medium", hint: "Suitcase" },
  { id: "large", label: "Large", hint: "Trunk/carton" },
];

export const TIME_SLOTS = ["07:00-09:00", "09:00-11:00", "11:00-13:00", "13:00-15:00", "15:00-17:00", "17:00-19:00", "19:00-21:00"];

export const STATUS_FLOW = ["requested", "assigned", "picked_up", "in_transit", "delivered"];
export const STATUS_LABEL: Record<string, string> = {
  requested: "Requested",
  assigned: "Partner assigned",
  picked_up: "Picked up",
  in_transit: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
export const NEXT_ACTION: Record<string, string> = {
  assigned: "Mark picked up",
  picked_up: "Start transit",
  in_transit: "Mark delivered",
};

export const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const C = {
  brand: "#0b9a70",
  brandDark: "#053d2e",
  brandSoft: "#eefcf6",
  saffron: "#ff9f1c",
  ink: "#0f172a",
  muted: "#64748b",
  faint: "#94a3b8",
  line: "#e2e8f0",
  bg: "#f6f7f9",
  white: "#ffffff",
  danger: "#e11d48",
};

export const STATUS_COLOR: Record<string, { bg: string; fg: string }> = {
  requested: { bg: "#fffbeb", fg: "#b45309" },
  assigned: { bg: "#f0f9ff", fg: "#0369a1" },
  picked_up: { bg: "#eef2ff", fg: "#4338ca" },
  in_transit: { bg: "#f5f3ff", fg: "#6d28d9" },
  delivered: { bg: "#eefcf6", fg: "#087a5a" },
  cancelled: { bg: "#f1f5f9", fg: "#64748b" },
};
