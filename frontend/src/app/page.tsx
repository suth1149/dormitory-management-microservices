"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAuthSession, normalizeRole } from "@/lib/auth";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const session = getAuthSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    const role = normalizeRole(session.role);
    router.replace(role === "ADMIN" ? "/admin" : "/student");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
      Đang điều hướng...
    </div>
  );
}
