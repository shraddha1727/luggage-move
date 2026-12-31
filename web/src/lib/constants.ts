// Mirrors backend/src/pricing.ts (areas, sizes, slots). Prices always come from the API.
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
  { id: "small", label: "Small", hint: "Backpack / cabin bag" },
  { id: "medium", label: "Medium", hint: "Check-in suitcase" },
  { id: "large", label: "Large", hint: "Trunk / big carton" },
] as const;

export const TIME_SLOTS = ["07:00-09:00", "09:00-11:00", "11:00-13:00", "13:00-15:00", "15:00-17:00", "17:00-19:00", "19:00-21:00"];

export const STATUS_FLOW = ["requested", "assigned", "picked_up", "in_transit", "delivered"] as const;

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
