"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { api } from "@/lib/api";
import { Game } from "@/types";
import { CATEGORY_METAS } from "@/data/categoryContent";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (game: Game) => void;
  editing: Game | null;
}

const CATEGORIES = CATEGORY_METAS.map((c) => c.category);

const emptyForm = {
  title: "",
  slug: "",
  description: "",
  thumbnail: "",
  embedUrl: "",
  embedWidth: "",
  embedHeight: "",
  previewVideo: "",
  instructions: "",
  category: CATEGORIES[0] ?? "",
  tags: "",
  featured: false,
  rating: 0,
  plays: 0,
};

const slugify = (s: string) =>
  s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const inputStyle = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.15)",
  color: "#fff",
} as const;

export default function AdminGameForm({ isOpen, onClose, onSaved, editing }: Props) {
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [thumbnailMode, setThumbnailMode] = useState<"upload" | "url">("upload");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (editing) {
      setForm({
        title: editing.title,
        slug: editing.slug,
        description: editing.description,
        thumbnail: editing.thumbnail,
        embedUrl: editing.embedUrl,
        embedWidth: editing.embedWidth ? String(editing.embedWidth) : "",
        embedHeight: editing.embedHeight ? String(editing.embedHeight) : "",
        previewVideo: editing.previewVideo ?? "",
        instructions: editing.instructions ?? "",
        category: editing.category,
        tags: editing.tags.join(", "),
        featured: editing.featured,
        rating: editing.rating,
        plays: editing.plays,
      });
      setSlugTouched(true);
      setThumbnailMode(editing.thumbnail.includes("/uploads/") ? "upload" : "url");
    } else {
      setForm(emptyForm);
      setSlugTouched(false);
      setThumbnailMode("upload");
    }
  }, [isOpen, editing]);

  if (!mounted || !isOpen) return null;

  const set = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleTitleChange = (val: string) => {
    set("title", val);
    if (!slugTouched) set("slug", slugify(val));
  };

  const handleFileSelect = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      set("thumbnail", url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.slug.trim() || !form.embedUrl.trim() || !form.category) {
      setError("Title, slug, embed URL and category are required");
      return;
    }

    const payload: Partial<Game> = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      thumbnail: form.thumbnail.trim(),
      embedUrl: form.embedUrl.trim(),
      embedWidth: Number(form.embedWidth) || undefined,
      embedHeight: Number(form.embedHeight) || undefined,
      previewVideo: form.previewVideo.trim() || undefined,
      instructions: form.instructions.trim() || undefined,
      category: form.category,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      featured: form.featured,
      rating: Number(form.rating) || 0,
      plays: Number(form.plays) || 0,
    };

    setSaving(true);
    try {
      const saved = editing
        ? await api.updateGame((editing._id ?? editing.id)!, payload)
        : await api.createGame(payload);
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const modal = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl relative flex flex-col"
        style={{
          background: "#150900",
          border: "1px solid rgba(249,115,22,0.3)",
          maxHeight: "min(600px, 85vh)",
        }}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0">
          <h2 className="text-lg font-extrabold" style={{ color: "#fff7ed" }}>
            {editing ? "Edit Game" : "Add Game"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg transition-opacity hover:opacity-60 cursor-pointer"
            style={{ color: "#64748b" }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 overflow-y-auto px-6 pb-6 modal-scroll"
        >
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
            style={inputStyle}
          />
          <input
            placeholder="Slug (URL-friendly identifier)"
            value={form.slug}
            onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }}
            required
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
            style={inputStyle}
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none"
            style={inputStyle}
          />
          <input
            placeholder="Embed URL (iframe src)"
            value={form.embedUrl}
            onChange={(e) => set("embedUrl", e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
            style={inputStyle}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number" min={1}
              placeholder="Game width (px, e.g. 800)"
              value={form.embedWidth}
              onChange={(e) => set("embedWidth", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="number" min={1}
              placeholder="Game height (px, e.g. 600)"
              value={form.embedHeight}
              onChange={(e) => set("embedHeight", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
          </div>
          <p className="text-xs -mt-1.5" style={{ color: "#64748b" }}>
            Native resolution of the game (from its embed page). Used to size the player without letterboxing — leave blank to default to 16:9.
          </p>
          <div>
            <div className="flex items-center gap-4 mb-2">
              <label className="flex items-center gap-1.5 text-sm font-semibold cursor-pointer" style={{ color: "#fff7ed" }}>
                <input
                  type="radio"
                  name="thumbnailMode"
                  checked={thumbnailMode === "upload"}
                  onChange={() => setThumbnailMode("upload")}
                  className="w-4 h-4 accent-orange-500"
                />
                Upload
              </label>
              <label className="flex items-center gap-1.5 text-sm font-semibold cursor-pointer" style={{ color: "#fff7ed" }}>
                <input
                  type="radio"
                  name="thumbnailMode"
                  checked={thumbnailMode === "url"}
                  onChange={() => setThumbnailMode("url")}
                  className="w-4 h-4 accent-orange-500"
                />
                URL
              </label>
            </div>

            {thumbnailMode === "url" ? (
              <input
                placeholder="Thumbnail image URL"
                value={form.thumbnail}
                onChange={(e) => set("thumbnail", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={inputStyle}
              />
            ) : (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                    e.target.value = "";
                  }}
                />
                <div
                  onClick={() => !uploading && fileInputRef.current?.click()}
                  className="w-full rounded-xl overflow-hidden relative group"
                  style={{ ...inputStyle, aspectRatio: "16/9", cursor: uploading ? "wait" : "pointer" }}
                >
                  {form.thumbnail ? (
                    <>
                      <Image src={form.thumbnail} alt="Thumbnail preview" fill unoptimized className="object-cover" />
                      <div
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: "rgba(0,0,0,0.55)" }}
                      >
                        <span className="text-sm font-bold text-white">
                          {uploading ? "Uploading..." : "Click to change image"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); set("thumbnail", ""); }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                        style={{ background: "rgba(0,0,0,0.6)" }}
                      >
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm font-semibold">
                        {uploading ? "Uploading..." : "Click to upload thumbnail"}
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <input
            placeholder="Preview video URL (optional, plays on hover)"
            value={form.previewVideo}
            onChange={(e) => set("previewVideo", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
            style={inputStyle}
          />
          <textarea
            placeholder="Instructions (how to play)"
            value={form.instructions}
            onChange={(e) => set("instructions", e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none"
            style={inputStyle}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={inputStyle}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} style={{ color: "#000" }}>{c}</option>
              ))}
            </select>
            <input
              placeholder="Tags (comma separated)"
              value={form.tags}
              onChange={(e) => set("tags", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <input
              type="number" min={0} max={5} step={0.1}
              placeholder="Rating"
              value={form.rating}
              onChange={(e) => set("rating", Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="number" min={0}
              placeholder="Plays"
              value={form.plays}
              onChange={(e) => set("plays", Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
            <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer" style={{ color: "#fff7ed" }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="w-4 h-4"
              />
              Featured
            </label>
          </div>

          {error && (
            <p className="text-sm text-center" style={{ color: "#f87171" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={saving || uploading}
            className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all mt-2 cursor-pointer disabled:cursor-not-allowed"
            style={{
              background: saving || uploading ? "#7a3300" : "linear-gradient(135deg,#f97316,#ea580c)",
              opacity: saving || uploading ? 0.7 : 1,
            }}
          >
            {saving ? "Saving..." : editing ? "Save Changes" : "Add Game"}
          </button>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
