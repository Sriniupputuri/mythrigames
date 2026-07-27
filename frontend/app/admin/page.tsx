"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { AdminStats } from "@/types";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "rgba(255,247,237,0.5)" }}>
        {label}
      </p>
      <p className="text-3xl font-extrabold mt-2" style={{ color: "#fff7ed" }}>
        {value.toLocaleString()}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getAdminStats().then(setStats).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold" style={{ color: "#fff7ed" }}>Dashboard</h1>

      {error && <p className="text-sm font-semibold" style={{ color: "#f87171" }}>{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard label="Total Games" value={stats?.totalGames ?? 0} />
        <StatCard label="Total Categories" value={stats?.totalCategories ?? 0} />
        <StatCard label="Total Users" value={stats?.totalUsers ?? 0} />
        <StatCard label="Total Plays" value={stats?.totalPlays ?? 0} />
      </div>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/admin/games"
          className="rounded-2xl p-5 flex-1 min-w-[220px] transition-all hover:-translate-y-0.5"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <p className="font-extrabold" style={{ color: "#fff7ed" }}>Manage Games →</p>
          <p className="text-sm font-semibold mt-1" style={{ color: "rgba(255,247,237,0.5)" }}>
            Add, edit, or remove games and their embed links.
          </p>
        </Link>
        <Link
          href="/admin/categories"
          className="rounded-2xl p-5 flex-1 min-w-[220px] transition-all hover:-translate-y-0.5"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <p className="font-extrabold" style={{ color: "#fff7ed" }}>Manage Categories →</p>
          <p className="text-sm font-semibold mt-1" style={{ color: "rgba(255,247,237,0.5)" }}>
            Add, edit, or reorder the homepage filter cards.
          </p>
        </Link>
        <Link
          href="/admin/users"
          className="rounded-2xl p-5 flex-1 min-w-[220px] transition-all hover:-translate-y-0.5"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <p className="font-extrabold" style={{ color: "#fff7ed" }}>Manage Users →</p>
          <p className="text-sm font-semibold mt-1" style={{ color: "rgba(255,247,237,0.5)" }}>
            View accounts and promote or demote admin access.
          </p>
        </Link>
      </div>
    </div>
  );
}
