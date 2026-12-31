import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "dev-secret";

export type Role = "customer" | "partner";
export interface AuthUser {
  id: string;
  role: Role;
  email: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(u: AuthUser) {
  return jwt.sign(u, SECRET, { expiresIn: "7d" });
}

export function requireAuth(role?: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    const h = req.headers.authorization;
    if (!h?.startsWith("Bearer ")) return res.status(401).json({ error: "Missing token" });
    try {
      const payload = jwt.verify(h.slice(7), SECRET) as AuthUser;
      if (role && payload.role !== role) return res.status(403).json({ error: `Only ${role}s can do this` });
      req.user = { id: payload.id, role: payload.role, email: payload.email };
      next();
    } catch {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
  };
}
