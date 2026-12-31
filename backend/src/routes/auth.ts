import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../db";
import { requireAuth, signToken, type Role } from "../auth";
import { HttpError, publicUser } from "../util";

const r = Router();

const signupSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  role: z.enum(["customer", "partner"]).default("customer"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

r.post("/signup", async (req, res) => {
  const body = signupSchema.parse(req.body);
  const exists = await prisma.user.findUnique({ where: { email: body.email } });
  if (exists) throw new HttpError(409, "Email already registered");
  const user = await prisma.user.create({
    data: { name: body.name, email: body.email, phone: body.phone, role: body.role, passwordHash: await bcrypt.hash(body.password, 10) },
  });
  const token = signToken({ id: user.id, role: user.role as Role, email: user.email });
  res.status(201).json({ token, user: publicUser(user) });
});

r.post("/login", async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) throw new HttpError(401, "Invalid email or password");
  const token = signToken({ id: user.id, role: user.role as Role, email: user.email });
  res.json({ token, user: publicUser(user) });
});

r.get("/me", requireAuth(), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) throw new HttpError(404, "User not found");
  res.json({ user: publicUser(user) });
});

export default r;
