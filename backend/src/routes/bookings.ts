import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { HttpError, isRealDate, istDate } from "../util";
import { TIME_SLOTS, estimate, trackingCode } from "../pricing";
import { estimateSchema } from "./meta";

const r = Router();

const createSchema = estimateSchema.extend({
  pickupAddress: z.string().trim().min(3),
  dropAddress: z.string().trim().min(3),
  pickupDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .refine(isRealDate, "Not a real calendar date")
    // String compare works for YYYY-MM-DD. "Today" is the current date in India (IST).
    .refine((s) => !isRealDate(s) || s >= istDate(), "Pickup date cannot be in the past"),
  timeSlot: z.string().refine((s) => TIME_SLOTS.includes(s), "Unknown time slot"),
  notes: z.string().max(300).optional(),
});

/** Strip the customer's phone number from a booking a partner has not accepted yet. */
export function hideCustomerPhone<T extends { customer: { phone: string | null } }>(b: T): T {
  return { ...b, customer: { ...b.customer, phone: null } };
}

export const bookingInclude = {
  events: { orderBy: { createdAt: "asc" as const } },
  partner: { select: { id: true, name: true, phone: true } },
  customer: { select: { id: true, name: true, phone: true } },
};

async function uniqueCode() {
  for (;;) {
    const code = trackingCode();
    if (!(await prisma.booking.findUnique({ where: { trackingCode: code } }))) return code;
  }
}

// Customer: create booking
r.post("/", requireAuth("customer"), async (req, res) => {
  const b = createSchema.parse(req.body);
  if (b.pickupArea === b.dropArea) throw new HttpError(400, "Pickup and drop areas must be different");
  const est = estimate(b.pickupArea, b.dropArea, b.bagCount, b.bagSize);
  const booking = await prisma.booking.create({
    data: {
      trackingCode: await uniqueCode(),
      customerId: req.user!.id,
      pickupArea: b.pickupArea,
      dropArea: b.dropArea,
      pickupAddress: b.pickupAddress,
      dropAddress: b.dropAddress,
      bagCount: b.bagCount,
      bagSize: b.bagSize,
      pickupDate: b.pickupDate,
      timeSlot: b.timeSlot,
      notes: b.notes,
      distanceKm: est.distanceKm,
      price: est.price,
      cabFare: est.cabFare,
      partnerEarning: est.partnerEarning,
      events: { create: { status: "requested", note: "Booking created" } },
    },
    include: bookingInclude,
  });
  res.status(201).json({ booking });
});

// Customer: list my bookings
r.get("/", requireAuth("customer"), async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { customerId: req.user!.id },
    orderBy: { createdAt: "desc" },
    include: bookingInclude,
  });
  res.json({ bookings });
});

// Customer or assigned partner: booking detail
r.get("/:id", requireAuth(), async (req, res) => {
  const booking = await prisma.booking.findUnique({ where: { id: String(req.params.id) }, include: bookingInclude });
  if (!booking) throw new HttpError(404, "Booking not found");
  const u = req.user!;
  if (booking.customerId === u.id || (booking.partnerId !== null && booking.partnerId === u.id)) {
    return res.json({ booking });
  }
  // Partners may preview an open job (paid, unassigned, still requested), without the customer's phone.
  const openJob = booking.status === "requested" && booking.paymentStatus === "paid" && booking.partnerId === null;
  if (u.role === "partner" && openJob) return res.json({ booking: hideCustomerPhone(booking) });
  throw new HttpError(404, "Booking not found");
});

// MOCK payment: always succeeds, no real gateway.
const paySchema = z.object({ method: z.enum(["upi", "card", "cash"]).default("upi") });
r.post("/:id/pay", requireAuth("customer"), async (req, res) => {
  const { method } = paySchema.parse(req.body ?? {});
  const booking = await prisma.booking.findUnique({ where: { id: String(req.params.id) } });
  if (!booking || booking.customerId !== req.user!.id) throw new HttpError(404, "Booking not found");
  if (booking.status === "cancelled") throw new HttpError(400, "Booking is cancelled");
  if (booking.paymentStatus === "paid") throw new HttpError(400, "Already paid");
  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      paymentStatus: "paid",
      paymentRef: `MOCKPAY-${method.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`, // MOCK
      events: { create: { status: booking.status, note: `Payment received via ${method.toUpperCase()} (mock)` } },
    },
    include: bookingInclude,
  });
  res.json({ booking: updated });
});

// Customer: cancel (only before pickup)
r.post("/:id/cancel", requireAuth("customer"), async (req, res) => {
  const booking = await prisma.booking.findUnique({ where: { id: String(req.params.id) } });
  if (!booking || booking.customerId !== req.user!.id) throw new HttpError(404, "Booking not found");
  if (!["requested", "assigned"].includes(booking.status)) throw new HttpError(400, `Cannot cancel a booking that is ${booking.status}`);
  const refunded = booking.paymentStatus === "paid";
  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      status: "cancelled",
      paymentStatus: refunded ? "refunded" : booking.paymentStatus,
      events: { create: { status: "cancelled", note: refunded ? "Cancelled by customer. Full refund issued (mock)" : "Cancelled by customer" } },
    },
    include: bookingInclude,
  });
  res.json({ booking: updated });
});

export default r;
