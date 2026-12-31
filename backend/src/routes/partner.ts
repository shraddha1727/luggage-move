import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { HttpError, istDate } from "../util";
import { STATUS_FLOW } from "../pricing";
import { bookingInclude, hideCustomerPhone } from "./bookings";

const r = Router();
r.use(requireAuth("partner"));

const NOTES: Record<string, string> = {
  assigned: "Partner assigned to your move",
  picked_up: "Bags picked up from your doorstep",
  in_transit: "Bags are on the pooled van, heading to drop",
  delivered: "Bags delivered. Thanks for moving with Bagwala!",
};

// Open jobs: requested and paid, nobody assigned yet
r.get("/jobs/open", async (_req, res) => {
  const jobs = await prisma.booking.findMany({
    where: { status: "requested", paymentStatus: "paid", partnerId: null },
    orderBy: [{ pickupDate: "asc" }, { timeSlot: "asc" }],
    include: bookingInclude,
  });
  // Phone number is only revealed once the partner has accepted the job.
  res.json({ jobs: jobs.map(hideCustomerPhone) });
});

// My jobs (assigned to me)
r.get("/jobs/mine", async (req, res) => {
  const jobs = await prisma.booking.findMany({
    where: { partnerId: req.user!.id },
    orderBy: { updatedAt: "desc" },
    include: bookingInclude,
  });
  res.json({ jobs });
});

r.post("/jobs/:id/accept", async (req, res) => {
  const id = String(req.params.id);
  // Atomic claim (only succeeds if still unassigned) + timeline event, in one transaction
  const claimed = await prisma.$transaction(async (tx) => {
    const c = await tx.booking.updateMany({
      where: { id, status: "requested", partnerId: null, paymentStatus: "paid" },
      data: { partnerId: req.user!.id, status: "assigned" },
    });
    if (c.count === 0) return false;
    await tx.bookingEvent.create({ data: { bookingId: id, status: "assigned", note: NOTES.assigned } });
    return true;
  });
  if (!claimed) throw new HttpError(409, "Job is no longer available");
  const job = await prisma.booking.findUnique({ where: { id }, include: bookingInclude });
  res.json({ job });
});

r.post("/jobs/:id/advance", async (req, res) => {
  const job = await prisma.booking.findUnique({ where: { id: String(req.params.id) } });
  if (!job || job.partnerId !== req.user!.id) throw new HttpError(404, "Job not found");
  const idx = STATUS_FLOW.indexOf(job.status as (typeof STATUS_FLOW)[number]);
  if (idx < 0 || idx >= STATUS_FLOW.length - 1) throw new HttpError(400, `Cannot advance a job that is ${job.status}`);
  const next = STATUS_FLOW[idx + 1];
  const updated = await prisma.booking.update({
    where: { id: job.id },
    data: { status: next, events: { create: { status: next, note: NOTES[next] } } },
    include: bookingInclude,
  });
  res.json({ job: updated });
});

r.get("/earnings", async (req, res) => {
  const jobs = await prisma.booking.findMany({ where: { partnerId: req.user!.id }, orderBy: { updatedAt: "desc" } });
  const delivered = jobs.filter((j) => j.status === "delivered");
  const active = jobs.filter((j) => ["assigned", "picked_up", "in_transit"].includes(j.status));
  const total = delivered.reduce((s, j) => s + j.partnerEarning, 0);
  const pending = active.reduce((s, j) => s + j.partnerEarning, 0);
  const today = istDate(); // partners work in Mumbai: "today" is the IST calendar day
  const todayTotal = delivered
    .filter((j) => istDate(j.updatedAt) === today)
    .reduce((s, j) => s + j.partnerEarning, 0);
  res.json({
    total,
    pending,
    today: todayTotal,
    deliveredCount: delivered.length,
    activeCount: active.length,
    recent: delivered.slice(0, 20).map((j) => ({
      id: j.id,
      trackingCode: j.trackingCode,
      pickupArea: j.pickupArea,
      dropArea: j.dropArea,
      bagCount: j.bagCount,
      earning: j.partnerEarning,
      deliveredAt: j.updatedAt,
    })),
  });
});

export default r;
