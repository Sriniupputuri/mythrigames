"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { User } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import AdminPagination from "@/components/AdminPagination";

function useDebounce<T>(value: T, delay = 350): T {
  const [d, setD] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setD(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return d;
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(10);
  const debouncedSearch = useDebounce(search);

  const load = useCallback((p: number) => {
    setLoading(true);
    api.getAdminUsers({ page: p, limit, search: debouncedSearch || undefined })
      .then((res) => {
        setUsers(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setPage(res.page);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [debouncedSearch, limit]);

  // Re-runs (and resets to page 1) whenever the debounced search term changes
  useEffect(() => { load(1); }, [load]);

  const toggleRole = async (u: User) => {
    const nextRole = u.role === "admin" ? "user" : "admin";
    setUpdatingId(u._id);
    try {
      const updated = await api.updateUserRole(u._id, nextRole);
      setUsers((prev) => prev.map((x) => (x._id === u._id ? updated : x)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold" style={{ color: "#fff7ed" }}>Users</h1>
        <input
          type="text"
          placeholder="Search by username or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2.5 rounded-xl text-sm outline-none w-full sm:w-64"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" }}
        />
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
                {["Username", "Email", "Role", "Joined", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-bold uppercase text-xs tracking-wider" style={{ color: "rgba(255,247,237,0.5)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center" style={{ color: "rgba(255,247,237,0.5)" }}>Loading...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center" style={{ color: "rgba(255,247,237,0.5)" }}>
                  {debouncedSearch ? `No users match "${debouncedSearch}".` : "No users yet."}
                </td></tr>
              ) : (
                users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td className="px-4 py-2.5 font-bold" style={{ color: "#fff7ed" }}>{u.username}</td>
                      <td className="px-4 py-2.5" style={{ color: "rgba(255,247,237,0.7)" }}>{u.email}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: u.role === "admin" ? "rgba(251,191,36,0.2)" : "rgba(255,255,255,0.08)",
                            color: u.role === "admin" ? "#fbbf24" : "rgba(255,247,237,0.7)",
                          }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-2.5" style={{ color: "rgba(255,247,237,0.5)" }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          onClick={() => toggleRole(u)}
                          disabled={isSelf || updatingId === u._id}
                          title={isSelf ? "You cannot change your own role" : undefined}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          style={{ background: "rgba(255,255,255,0.08)", color: "#fff7ed" }}
                        >
                          {updatingId === u._id ? "..." : u.role === "admin" ? "Demote to User" : "Promote to Admin"}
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
    </div>
  );
}
