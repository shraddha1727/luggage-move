import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import metaRoutes from "./routes/meta";
import bookingRoutes from "./routes/bookings";
import partnerRoutes from "./routes/partner";
import trackRoutes from "./routes/track";
import { errorHandler } from "./util";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bagwala-backend", time: new Date().toISOString() });
});
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/partner", partnerRoutes);
app.use("/api/track", trackRoutes);
app.use("/api", metaRoutes);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 4001;
if (!process.env.VERCEL) app.listen(PORT, () => console.log(`Bagwala API on http://localhost:${PORT}`));

export default app;
