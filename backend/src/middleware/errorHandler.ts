import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { GameZipError } from "../utils/gameZip";
import { UploadError } from "../utils/uploads";

const label = (field: string) => field.charAt(0).toUpperCase() + field.slice(1);

// Must be registered last, after all routes — Express recognizes an error
// middleware by its 4-argument signature.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  // Expected, user-facing problems with an uploaded file
  if (err instanceof UploadError || err instanceof GameZipError) {
    res.status(400).json({ message: err.message });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const firstField = Object.keys(err.errors)[0];
    const fieldError = err.errors[firstField];
    const message = fieldError?.kind === "required" ? `${label(firstField)} is required` : fieldError.message;
    res.status(400).json({ message });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: `Invalid ${err.path}` });
    return;
  }

  if (typeof err === "object" && err !== null && "code" in err && (err as { code?: number }).code === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const field = keyValue ? Object.keys(keyValue)[0] : "Value";
    res.status(409).json({ message: `${label(field)} already exists` });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
}
