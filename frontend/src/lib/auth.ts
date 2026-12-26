import { AuthResponse } from "@/types";

const AUTH_STORAGE_KEY = "dorm_auth_session";

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  userId: number;
  username: string;
  role: string;
}

export function normalizeRole(role?: string | null): "ADMIN" | "STUDENT" | "UNKNOWN" {
  if (!role) return "UNKNOWN";
  const upper = role.toUpperCase();
  if (upper === "ADMIN" || upper === "ROLE_ADMIN") return "ADMIN";
  if (upper === "STUDENT" || upper === "ROLE_STUDENT") return "STUDENT";
  return "UNKNOWN";
}

export function saveAuthSession(data: AuthResponse): AuthSession {
  const session: AuthSession = {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    userId: data.userId,
    username: data.username,
    role: data.role,
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }
  return session;
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

