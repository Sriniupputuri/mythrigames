import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import Game from "../models/Game";
import { protect, adminOnly } from "../middleware/auth";
import { asyncHandler } from "../middleware/asyncHandler";

const router = Router();

// GET /api/games
router.get("/", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { category, search } = req.query as { category?: string; search?: string };
  const filter: Record<string, unknown> = {};
  if (category && category !== "All") filter.category = category;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { tags:  { $regex: search, $options: "i" } },
    ];
  }
  const games = await Game.find(filter).sort({ featured: -1, plays: -1 });
  res.json(games);
}));

// GET /api/games/:slug
router.get("/:slug", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const game = await Game.findOne({ slug: req.params.slug });
  if (!game) { res.status(404).json({ message: "Game not found" }); return; }
  res.json(game);
}));

// POST /api/games — admin
router.post(
  "/",
  protect,
  adminOnly,
  [
    body("title").trim().notEmpty().withMessage("Title required"),
    body("slug").trim().notEmpty().withMessage("Slug required"),
    body("description").trim().notEmpty().withMessage("Description required"),
    body("thumbnail").trim().notEmpty().withMessage("Thumbnail required"),
    body("embedUrl").notEmpty().withMessage("Embed URL required"),
    body("category").notEmpty().withMessage("Category required"),
  ],
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) { res.status(400).json({ message: errors.array()[0].msg }); return; }
    const existing = await Game.findOne({ slug: req.body.slug });
    if (existing) { res.status(409).json({ message: "Slug already exists" }); return; }
    const game = await Game.create(req.body);
    res.status(201).json(game);
  })
);

// PUT /api/games/:id — admin
router.put("/:id", protect, adminOnly, asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const game = await Game.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!game) { res.status(404).json({ message: "Game not found" }); return; }
  res.json(game);
}));

// DELETE /api/games/:id — admin
router.delete("/:id", protect, adminOnly, asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const game = await Game.findByIdAndDelete(req.params.id);
  if (!game) { res.status(404).json({ message: "Game not found" }); return; }
  res.json({ message: "Game deleted" });
}));

export default router;
