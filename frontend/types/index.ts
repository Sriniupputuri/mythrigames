export interface Game {
  _id?: string;
  id?: string;
  slug: string;
  title: string;
  description: string;
  thumbnail: string;
  embedUrl: string;
  embedWidth?: number;
  embedHeight?: number;
  category: string;
  tags: string[];
  featured: boolean;
  plays: number;
  rating: number;
  previewVideo?: string;
  instructions?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  googleId?: string;
  facebookId?: string;
  discordId?: string;
  role: "user" | "admin";
  favorites: string[];
  playHistory: Array<{
    game: Game | string;
    playedAt: string;
    count: number;
  }>;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AdminStats {
  totalGames: number;
  totalUsers: number;
  totalCategories: number;
  totalPlays: number;
}

export interface Category {
  _id?: string;
  id?: string;
  label: string;
  icon: string;
  filterType: "category" | "tag" | "all";
  filterValue: string;
  section: "featured" | "regular";
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
