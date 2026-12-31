import { Router } from "express";
import { prisma } from "../db";
import { HttpError } from "../util";

const r = Router();

// Public tracking by code: exposes no personal details beyond partner first name.
r.get("/:code", async (req, res) => {
  const code = String(req.params.code).toUpperCase().trim();
  const b = await prisma.booking.findUnique({
    where: { trackingCode: code },
    include: { events: { orderBy: { createdAt: "asc" } }, partner: { select: { name: true } } },
  });
  if (!b) throw new HttpError(404, "No booking with that tracking code");
  res.json({
    tracking: {
      trackingCode: b.trackingCode,
      status: b.status,
      pickupArea: b.pickupArea,
      dropArea: b.dropArea,
      bagCount: b.bagCount,
      bagSize: b.bagSize,
      pickupDate: b.pickupDate,
      timeSlot: b.timeSlot,
      partnerName: b.partner?.name.split(" ")[0] ?? null,
      events: b.events.map((e) => ({ status: e.status, note: e.note, createdAt: e.createdAt })),
    },
  });
});

export default r;
