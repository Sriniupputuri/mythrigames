import { Game, User, AuthResponse, AdminStats, Paginated, Category } from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("mg_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string>),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "Request failed");
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  register: (body: { username: string; email: string; password: string }) =>
    request<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),

  adminLogin: (body: { email: string; password: string }) =>
    request<AuthResponse>("/api/auth/admin-login", { method: "POST", body: JSON.stringify(body) }),

  googleAuth: (accessToken: string) =>
    request<AuthResponse>("/api/auth/google", { method: "POST", body: JSON.stringify({ accessToken }) }),

  facebookAuth: (accessToken: string) =>
    request<AuthResponse>("/api/auth/facebook", { method: "POST", body: JSON.stringify({ accessToken }) }),

  discordAuth: (code: string, redirectUri: string) =>
    request<AuthResponse>("/api/auth/discord", { method: "POST", body: JSON.stringify({ code, redirectUri }) }),

  me: () => request<User>("/api/auth/me"),

  // Games
  getGames: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "All") qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    return request<Game[]>(`/api/games?${qs.toString()}`);
  },

  getGameBySlug: (slug: string) => request<Game>(`/api/games/${slug}`),

  createGame: (data: Partial<Game>) =>
    request<Game>("/api/games", { method: "POST", body: JSON.stringify(data) }),

  updateGame: (id: string, data: Partial<Game>) =>
    request<Game>(`/api/games/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  deleteGame: (id: string) =>
    request<{ message: string }>(`/api/games/${id}`, { method: "DELETE" }),

  // Categories
  getCategories: () => request<Category[]>("/api/categories"),

  createCategory: (data: Partial<Category>) =>
    request<Category>("/api/categories", { method: "POST", body: JSON.stringify(data) }),

  updateCategory: (id: string, data: Partial<Category>) =>
    request<Category>(`/api/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  deleteCategory: (id: string) =>
    request<{ message: string }>(`/api/categories/${id}`, { method: "DELETE" }),

  // Users
  getProfile: () => request<User>("/api/users/profile"),

  getFavorites: () => request<Game[]>("/api/users/favorites"),

  addFavorite: (gameId: string) =>
    request<{ message: string }>(`/api/users/favorites/${gameId}`, { method: "POST" }),

  removeFavorite: (gameId: string) =>
    request<{ message: string }>(`/api/users/favorites/${gameId}`, { method: "DELETE" }),

  recordPlay: (gameId: string) =>
    request<{ message: string }>(`/api/users/history/${gameId}`, { method: "POST" }),

  // Admin
  getAdminStats: () => request<AdminStats>("/api/admin/stats"),

  getAdminGames: (params?: { page?: number; limit?: number; search?: string; category?: string }) => {
    const qs = new URLSearchParams();
    qs.set("page", String(params?.page ?? 1));
    qs.set("limit", String(params?.limit ?? 10));
    if (params?.search) qs.set("search", params.search);
    if (params?.category && params.category !== "All") qs.set("category", params.category);
    return request<Paginated<Game>>(`/api/admin/games?${qs.toString()}`);
  },

  getAdminCategories: (params?: { page?: number; limit?: number; search?: string; section?: string }) => {
    const qs = new URLSearchParams();
    qs.set("page", String(params?.page ?? 1));
    qs.set("limit", String(params?.limit ?? 20));
    if (params?.search) qs.set("search", params.search);
    if (params?.section && params.section !== "all") qs.set("section", params.section);
    return request<Paginated<Category>>(`/api/admin/categories?${qs.toString()}`);
  },

  getAdminUsers: (params?: { page?: number; limit?: number; search?: string }) => {
    const qs = new URLSearchParams();
    qs.set("page", String(params?.page ?? 1));
    qs.set("limit", String(params?.limit ?? 10));
    if (params?.search) qs.set("search", params.search);
    return request<Paginated<User>>(`/api/admin/users?${qs.toString()}`);
  },

  updateUserRole: (userId: string, role: "user" | "admin") =>
    request<User>(`/api/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  uploadImage: async (file: File): Promise<{ url: string }> => {
    const token = getToken();
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${BASE}/api/admin/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error((err as { message?: string }).message ?? "Upload failed");
    }
    return res.json();
  },
};
