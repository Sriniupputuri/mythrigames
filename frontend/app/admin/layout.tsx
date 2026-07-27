"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { href: "/admin/games", label: "Games", icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
  { href: "/admin/categories", label: "Categories", icon: "M4 6h16M4 12h16M4 18h7" },
  { href: "/admin/users", label: "Users", icon: "M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-4a4 4 0 10-8 0 4 4 0 008 0zm6 0a4 4 0 10-8 0 4 4 0 008 0z" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const isAdmin = !!user && user.role === "admin";
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!isAdmin && !isLoginPage) {
      router.replace("/admin/login");
    } else if (isAdmin && isLoginPage) {
      router.replace("/admin");
    }
  }, [loading, isAdmin, isLoginPage, router]);

  // Close the mobile drawer whenever the route changes
  useEffect(() => { setNavOpen(false); }, [pathname]);

  if (isLoginPage) return <>{children}</>;

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0c0500" }}>
        <div
          className="w-10 h-10 rounded-full border-4 animate-spin"
          style={{ borderColor: "rgba(255,255,255,0.1)", borderTopColor: "#f97316" }}
        />
      </div>
    );
  }

  const sidebarContent = (
    <>
      <div className="px-2 py-3 mb-2">
        <p className="font-extrabold text-lg" style={{ color: "#fff7ed" }}>Mythri Games</p>
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "#f97316" }}>Admin</p>
      </div>

      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl text-sm font-bold transition-all hover:opacity-80"
        style={{ background: "rgba(249,115,22,0.12)", color: "#f97316", border: "1px solid rgba(249,115,22,0.3)" }}
      >
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
        View Portal
      </a>

      {NAV.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all"
            style={{
              background: active ? "linear-gradient(135deg,#f97316,#ea580c)" : "transparent",
              color: active ? "#fff" : "rgba(255,247,237,0.65)",
            }}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
            </svg>
            {item.label}
          </Link>
        );
      })}

      <div className="mt-auto pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <p className="px-3 text-xs font-semibold truncate" style={{ color: "rgba(255,247,237,0.4)" }}>
          {user.username} ({user.email})
        </p>
        <button
          onClick={() => { logout(); router.replace("/admin/login"); }}
          className="w-full mt-2 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer hover:opacity-80"
          style={{ color: "#f87171" }}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen md:flex" style={{ background: "#0c0500" }}>
      {/* Mobile top bar — hidden on md+ where the sidebar is always visible */}
      <div
        className="md:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-30"
        style={{ background: "#0c0500", borderBottom: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div>
          <p className="font-extrabold text-base" style={{ color: "#fff7ed" }}>Mythri Games</p>
          <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#f97316" }}>Admin</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg cursor-pointer"
            style={{ background: "rgba(249,115,22,0.12)", color: "#f97316" }}
            aria-label="View portal"
            title="View Portal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button
            onClick={() => setNavOpen(true)}
            className="p-2 rounded-lg cursor-pointer"
            style={{ background: "rgba(255,255,255,0.06)", color: "#fff7ed" }}
            aria-label="Open menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer backdrop */}
      {navOpen && (
        <div
          className="md:hidden fixed inset-0 z-40"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={() => setNavOpen(false)}
        />
      )}

      {/* Sidebar — slide-in drawer on mobile, static column on md+ */}
      <aside
        className="md:hidden fixed inset-y-0 left-0 z-50 w-64 flex flex-col p-4 gap-1 transition-transform duration-200 overflow-y-auto modal-scroll"
        style={{
          background: "#0c0500",
          borderRight: "1px solid rgba(255,255,255,0.08)",
          transform: navOpen ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        {sidebarContent}
      </aside>
      <aside
        className="hidden md:flex md:w-56 md:shrink-0 flex-col p-4 gap-1"
        style={{ background: "rgba(255,255,255,0.03)", borderRight: "1px solid rgba(255,255,255,0.08)" }}
      >
        {sidebarContent}
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
