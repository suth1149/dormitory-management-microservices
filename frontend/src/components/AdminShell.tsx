"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
  AuthSession,
  clearAuthSession,
  getAuthSession,
  normalizeRole,
} from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Tổng quan", icon: "📊" },
  { href: "/admin/rooms", label: "Phòng ở", icon: "🏢" },
  { href: "/admin/beds", label: "Giường", icon: "🛏️" },
  { href: "/admin/bills", label: "Hóa đơn điện nước", icon: "⚡" },
  { href: "/admin/users", label: "Người dùng", icon: "👥" },
  { href: "/admin/assets", label: "Tài sản", icon: "🧰" },
];

export default function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const current = getAuthSession();
    if (!current) {
      router.replace("/login");
      return;
    }
    if (normalizeRole(current.role) !== "ADMIN") {
      router.replace("/student");
      return;
    }
    setSession(current);
    setReady(true);
  }, [router]);

  const handleLogout = async () => {
    try {
      if (session?.refreshToken) {
        await apiFetch("/api/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken: session.refreshToken }),
        });
      }
    } catch {
      // ignore logout error
    } finally {
      clearAuthSession();
      router.replace("/login");
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800">
          <div className="text-lg font-bold tracking-tight">KTX Admin</div>
          <div className="text-xs text-slate-400 mt-1 truncate">
            {session?.username} · {session?.role}
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-800 bg-slate-900">
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-sm font-medium text-center text-red-200 bg-red-950/50 hover:bg-red-900/60 border border-red-800/60 rounded-md transition cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-800">{title}</h1>
          <span className="text-xs text-slate-500">
            Gateway: {process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"}
          </span>
        </header>
        <div className="p-6 flex-1">{children}</div>
      </main>
    </div>
  );
}
