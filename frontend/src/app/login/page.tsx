"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { normalizeRole, saveAuthSession } from "@/lib/auth";
import { AuthResponse } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      saveAuthSession(data);
      const role = normalizeRole(data.role);
      router.replace(role === "ADMIN" ? "/admin" : "/student");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-2xl font-bold text-slate-900">Đăng nhập KTX</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kết nối qua API Gateway ({process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"})
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tên đăng nhập
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập username"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-black placeholder:text-slate-400 [-webkit-text-fill-color:#000000] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-black placeholder:text-slate-400 [-webkit-text-fill-color:#000000] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg text-sm transition cursor-pointer"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="text-blue-600 hover:underline font-medium">
            Đăng ký ngay
          </Link>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-2">
          <div>Điền nhanh tài khoản test (local):</div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setUsername("qa_test_sv");
                setPassword("TestPassword123");
              }}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 cursor-pointer"
            >
              STUDENT: qa_test_sv
            </button>
            <button
              type="button"
              onClick={() => {
                setUsername("admin");
                setPassword("AdminPassword123");
              }}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 cursor-pointer"
            >
              ADMIN: admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
