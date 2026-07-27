import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import Category from "../models/Category";
import { protect, adminOnly } from "../middleware/auth";
import { asyncHandler } from "../middleware/asyncHandler";

const router = Router();

// GET /api/categories — public, sorted for display (featured section first, then order)
router.get("/", asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const categories = await Category.find().sort({ section: 1, order: 1, createdAt: 1 });
  res.json(categories);
}));

// POST /api/categories — admin
router.post(
  "/",
  protect,
  adminOnly,
  [
    body("label").trim().notEmpty().withMessage("Label required"),
    body("icon").trim().notEmpty().withMessage("Icon required"),
    body("filterType").isIn(["category", "tag", "all"]).withMessage("Invalid filter type"),
    body("section").isIn(["featured", "regular"]).withMessage("Invalid section"),
  ],
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) { res.status(400).json({ message: errors.array()[0].msg }); return; }
    const category = await Category.create(req.body);
    res.status(201).json(category);
  })
);

// PUT /api/categories/:id — admin
router.put("/:id", protect, adminOnly, asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) { res.status(404).json({ message: "Category not found" }); return; }
  res.json(category);
}));

// DELETE /api/categories/:id — admin
router.delete("/:id", protect, adminOnly, asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) { res.status(404).json({ message: "Category not found" }); return; }
  res.json({ message: "Category deleted" });
}));

export default router;
