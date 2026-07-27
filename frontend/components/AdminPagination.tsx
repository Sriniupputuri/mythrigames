"use client";

interface Props {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

const LIMIT_OPTIONS = [10, 20, 50, 100, 1000];

export default function AdminPagination({ page, totalPages, total, limit, onPageChange, onLimitChange }: Props) {
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between flex-wrap gap-3 px-4 py-3" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="flex items-center flex-wrap gap-3">
        <p className="text-xs font-semibold" style={{ color: "rgba(255,247,237,0.5)" }}>
          Showing {from}–{to} of {total}
        </p>
        <label className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "rgba(255,247,237,0.5)" }}>
          Rows:
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="px-2 py-1 rounded-lg text-xs outline-none cursor-pointer"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff7ed" }}
          >
            {LIMIT_OPTIONS.map((n) => (
              <option key={n} value={n} style={{ color: "#000" }}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "rgba(255,255,255,0.08)", color: "#fff7ed" }}
        >
          ← Prev
        </button>
        <span className="text-xs font-bold" style={{ color: "rgba(255,247,237,0.7)" }}>
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "rgba(255,255,255,0.08)", color: "#fff7ed" }}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
