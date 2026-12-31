import { Router } from "express";
import { z } from "zod";
import { AREAS, AREA_IDS, BAG_SIZES, RATES, TIME_SLOTS, estimate } from "../pricing";
import { HttpError } from "../util";

const r = Router();

export const estimateSchema = z.object({
  pickupArea: z.enum(AREA_IDS),
  dropArea: z.enum(AREA_IDS),
  bagCount: z.coerce.number().int().min(1).max(10),
  bagSize: z.enum(BAG_SIZES),
});

r.get("/areas", (_req, res) => {
  res.json({ areas: AREAS });
});

r.get("/config", (_req, res) => {
  res.json({ areas: AREAS, bagSizes: BAG_SIZES, timeSlots: TIME_SLOTS, rates: RATES });
});

r.post("/estimate", (req, res) => {
  const b = estimateSchema.parse(req.body);
  if (b.pickupArea === b.dropArea) throw new HttpError(400, "Pickup and drop areas must be different");
  res.json(estimate(b.pickupArea, b.dropArea, b.bagCount, b.bagSize));
});

export default r;
