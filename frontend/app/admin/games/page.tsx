"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { Game } from "@/types";
import AdminGameForm from "@/components/AdminGameForm";
import AdminPagination from "@/components/AdminPagination";
import ConfirmDialog from "@/components/ConfirmDialog";

function useDebounce<T>(value: T, delay = 350): T {
  const [d, setD] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setD(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return d;
}

export default function AdminGamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Game | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<Game | null>(null);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(10);
  const debouncedSearch = useDebounce(search);

  const load = useCallback((p: number) => {
    setLoading(true);
    api.getAdminGames({ page: p, limit, search: debouncedSearch || undefined })
      .then((res) => {
        setGames(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setPage(res.page);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [debouncedSearch, limit]);

  // Re-runs (and resets to page 1) whenever the debounced search term changes
  useEffect(() => { load(1); }, [load]);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (game: Game) => { setEditing(game); setFormOpen(true); };

  // New/edited games are simplest to reflect by re-fetching from the server —
  // sort order and page boundaries can shift under pagination.
  const handleSaved = () => load(editing ? page : 1);

  const handleDelete = async () => {
    if (!confirmTarget) return;
    const id = (confirmTarget._id ?? confirmTarget.id)!;
    setDeletingId(id);
    try {
      await api.deleteGame(id);
      const isLastOnPage = games.length === 1 && page > 1;
      load(isLastOnPage ? page - 1 : page);
      setConfirmTarget(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete game");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold" style={{ color: "#fff7ed" }}>Games</h1>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search by title or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2.5 rounded-xl text-sm outline-none flex-1 sm:w-56 sm:flex-initial"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" }}
          />
          <button
            onClick={openAdd}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer transition-all hover:-translate-y-0.5 whitespace-nowrap"
            style={{ background: "linear-gradient(135deg,#f97316,#ea580c)" }}
          >
            + Add Game
          </button>
        </div>
      </div>

      {error && <p className="text-sm font-semibold" style={{ color: "#f87171" }}>{error}</p>}

      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                {["", "Title", "Category", "Slug", "Featured", "Rating", "Plays", ""].map((h, i) => (
                  <th key={i} className="text-left px-4 py-3 font-bold uppercase text-xs tracking-wider" style={{ color: "rgba(255,247,237,0.5)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center" style={{ color: "rgba(255,247,237,0.5)" }}>Loading...</td></tr>
              ) : games.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center" style={{ color: "rgba(255,247,237,0.5)" }}>
                  {debouncedSearch ? `No games match "${debouncedSearch}".` : "No games yet."}
                </td></tr>
              ) : (
                games.map((game) => {
                  const id = game._id ?? game.id ?? game.slug;
                  return (
                    <tr key={id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td className="px-4 py-2.5">
                        <div className="relative w-12 h-9 rounded-md overflow-hidden shrink-0" style={{ background: "rgba(255,255,255,0.06)" }}>
                          {game.thumbnail && (
                            <Image src={game.thumbnail} alt={game.title} fill unoptimized className="object-cover" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-bold" style={{ color: "#fff7ed" }}>{game.title}</td>
                      <td className="px-4 py-2.5" style={{ color: "rgba(255,247,237,0.7)" }}>{game.category}</td>
                      <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "rgba(255,247,237,0.5)" }}>{game.slug}</td>
                      <td className="px-4 py-2.5">
                        {game.featured && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(251,191,36,0.2)", color: "#fbbf24" }}>
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5" style={{ color: "rgba(255,247,237,0.7)" }}>{game.rating}</td>
                      <td className="px-4 py-2.5" style={{ color: "rgba(255,247,237,0.7)" }}>{game.plays.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEdit(game)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer mr-2"
                          style={{ background: "rgba(255,255,255,0.08)", color: "#fff7ed" }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmTarget(game)}
                          disabled={deletingId === id}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
                          style={{ background: "rgba(248,113,113,0.15)", color: "#f87171" }}
                        >
                          {deletingId === id ? "..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          onPageChange={load}
          onLimitChange={setLimit}
        />
      </div>

      <AdminGameForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
        editing={editing}
      />

      <ConfirmDialog
        isOpen={!!confirmTarget}
        title="Delete game?"
        message={`Delete "${confirmTarget?.title}"? This cannot be undone.`}
        loading={!!deletingId}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
