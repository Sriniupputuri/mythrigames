import { Router, Request, Response } from "express";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import Game from "../models/Game";
import User from "../models/User";
import Category from "../models/Category";
import { protect, adminOnly } from "../middleware/auth";
import { asyncHandler } from "../middleware/asyncHandler";

const router = Router();

// All admin routes require auth + admin role
router.use(protect, adminOnly);

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, "..", "..", "uploads"),
    filename: (_req, file, cb) => {
      cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      cb(new Error("Only JPEG, PNG, WEBP or GIF images are allowed"));
      return;
    }
    cb(null, true);
  },
});

// POST /api/admin/upload — accepts a single "image" file, returns its public URL
router.post("/upload", (req: Request, res: Response): void => {
  upload.single("image")(req, res, (err: unknown) => {
    if (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Upload failed" });
      return;
    }
    if (!req.file) {
      res.status(400).json({ message: "No image file provided" });
      return;
    }
    const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    res.status(201).json({ url });
  });
});

// GET /api/admin/stats
router.get("/stats", asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const [totalGames, totalUsers, totalCategories, playsAgg] = await Promise.all([
    Game.countDocuments(),
    User.countDocuments(),
    Category.countDocuments(),
    Game.aggregate([{ $group: { _id: null, total: { $sum: "$plays" } } }]),
  ]);
  res.json({
    totalGames,
    totalUsers,
    totalCategories,
    totalPlays: playsAgg[0]?.total ?? 0,
  });
}));

// GET /api/admin/games — paginated, for the admin table
router.get("/games", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 10));
  const { search, category } = req.query as { search?: string; category?: string };

  const filter: Record<string, unknown> = {};
  if (category && category !== "All") filter.category = category;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  const [data, total] = await Promise.all([
    Game.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Game.countDocuments(filter),
  ]);

  res.json({ data, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

// GET /api/admin/categories — paginated, for the admin table
router.get("/categories", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 20));
  const { search, section } = req.query as { search?: string; section?: string };

  const filter: Record<string, unknown> = {};
  if (section && section !== "all") filter.section = section;
  if (search) filter.label = { $regex: search, $options: "i" };

  const [data, total] = await Promise.all([
    Category.find(filter).sort({ section: 1, order: 1 }).skip((page - 1) * limit).limit(limit),
    Category.countDocuments(filter),
  ]);

  res.json({ data, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

// GET /api/admin/users — paginated, for the admin table
router.get("/users", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 10));
  const { search } = req.query as { search?: string };

  const filter: Record<string, unknown> = {};
  if (search) {
    filter.$or = [
      { username: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const [data, total] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ data, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

// PATCH /api/admin/users/:id/role
router.patch("/users/:id/role", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (req.params.id === req.user!._id.toString()) {
    res.status(400).json({ message: "Cannot change your own role" });
    return;
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true }
  ).select("-password");
  if (!user) { res.status(404).json({ message: "User not found" }); return; }
  res.json(user);
}));

export default router;
