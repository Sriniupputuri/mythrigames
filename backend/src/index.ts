import "dotenv/config";
import path from "path";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import authRoutes     from "./routes/auth";
import gameRoutes     from "./routes/games";
import userRoutes     from "./routes/users";
import adminRoutes    from "./routes/admin";
import categoryRoutes from "./routes/categories";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

// Middleware
// Both http/https localhost:3000 are allowed since Facebook Login requires HTTPS
// even in local dev, while everything else works fine over plain HTTP.
const allowedOrigins = [process.env.FRONTEND_URL, "http://localhost:3000", "https://localhost:3000"].filter(
  (o): o is string => Boolean(o)
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) callback(null, true);
      else callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());

// Uploaded images (thumbnails, etc.) — served as static files
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// Routes
app.use("/api/auth",       authRoutes);
app.use("/api/games",      gameRoutes);
app.use("/api/users",      userRoutes);
app.use("/api/admin",      adminRoutes);
app.use("/api/categories", categoryRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Must be registered after all routes — catches errors forwarded via asyncHandler
// and turns them into JSON responses instead of crashing the process.
app.use(errorHandler);

// Connect to MongoDB then start server
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/managames";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

export default app;
