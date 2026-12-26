"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  AuthSession,
  clearAuthSession,
  getAuthSession,
  normalizeRole,
} from "@/lib/auth";
import { NotificationItem, Room, User, UtilityBill } from "@/types";

export default function StudentPage() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [room, setRoom] = useState<Room | null>(null);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, notifsRes, roomRes, billsRes] = await Promise.allSettled([
        apiFetch<User>("/api/users/me"),
        apiFetch<NotificationItem[]>("/api/notifications"),
        apiFetch<Room>("/api/rooms/my"),
        apiFetch<UtilityBill[]>("/api/utility-bills/my"),
      ]);
      if (meRes.status === "fulfilled") setProfile(meRes.value);
      if (notifsRes.status === "fulfilled") setNotifications(notifsRes.value);
      if (roomRes.status === "fulfilled") setRoom(roomRes.value);
      else setRoom(null);
      if (billsRes.status === "fulfilled") setBills(billsRes.value);
      else setBills([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tải được dữ liệu sinh viên");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const current = getAuthSession();
    if (!current) {
      router.replace("/login");
      return;
    }
    if (normalizeRole(current.role) === "ADMIN") {
      router.replace("/admin");
      return;
    }
    setSession(current);
    loadData();
  }, [router, loadData]);

  const handleMarkRead = async (id: number) => {
    try {
      const updated = await apiFetch<NotificationItem>(`/api/notifications/${id}/read`, {
        method: "PATCH",
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: updated.isRead } : n))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đánh dấu đã đọc");
    }
  };

  const handleLogout = async () => {
    try {
      if (session?.refreshToken) {
        await apiFetch("/api/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken: session.refreshToken }),
        });
      }
    } catch {
      // ignore
    } finally {
      clearAuthSession();
      router.replace("/login");
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        Đang tải phiên sinh viên...
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Cổng thông tin Sinh viên</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Xin chào, {profile?.fullName || session.username} (userId: {session.userId}, role: {session.role})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md border border-slate-300 cursor-pointer"
          >
            {loading ? "Đang tải..." : "Làm mới"}
          </button>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md border border-red-200 cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            Hồ sơ cá nhân
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Đang tải thông tin...</p>
          ) : profile ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-500">Tên đăng nhập:</span>{" "}
                <span className="font-medium text-slate-900">{profile.username}</span>
              </div>
              <div>
                <span className="text-slate-500">Họ và tên:</span>{" "}
                <span className="font-medium text-slate-900">{profile.fullName}</span>
              </div>
              <div>
                <span className="text-slate-500">Email:</span>{" "}
                <span className="font-medium text-slate-900">{profile.email}</span>
              </div>
              <div>
                <span className="text-slate-500">Vai trò / Trạng thái:</span>{" "}
                <span className="font-medium text-slate-900">
                  {profile.role} · {profile.active ? "Đang hoạt động" : "Bị khóa"}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Không có dữ liệu hồ sơ.</p>
          )}
        </section>

        <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-800">
              Thông báo của tôi
            </h2>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {unreadCount} chưa đọc
            </span>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Đang tải thông báo...</p>
          ) : notifications.length === 0 ? (
            <p className="text-sm text-slate-500">Bạn chưa có thông báo nào.</p>
          ) : (
            <ul className="divide-y divide-slate-200">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`py-3 flex items-start justify-between gap-4 ${
                    n.isRead ? "opacity-75" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {n.type}
                      </span>
                      <span className="text-sm font-medium text-slate-900">
                        {n.title}
                      </span>
                      {!n.isRead && (
                        <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{n.content}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString("vi-VN") : ""}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="shrink-0 px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded border border-blue-200 cursor-pointer"
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            Phòng ở hiện tại
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Đang tải thông tin phòng...</p>
          ) : room ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div>
                <span className="text-slate-500">Mã phòng:</span>{" "}
                <span className="font-medium text-slate-900">{room.roomCode}</span>
              </div>
              <div>
                <span className="text-slate-500">Tòa / Tầng:</span>{" "}
                <span className="font-medium text-slate-900">
                  {room.building} - Tầng {room.floor}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Sức chứa:</span>{" "}
                <span className="font-medium text-slate-900">
                  {room.currentOccupancy} / {room.capacity}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Trạng thái:</span>{" "}
                <span className="font-medium text-slate-900">{room.status}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Chưa có thông tin phòng ở.</p>
          )}
        </section>

        <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            Hóa đơn điện nước
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Đang tải hóa đơn...</p>
          ) : bills.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có hóa đơn điện nước.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Kỳ</th>
                    <th className="px-3 py-2">Điện (kWh)</th>
                    <th className="px-3 py-2">Nước (m3)</th>
                    <th className="px-3 py-2">Tổng tiền</th>
                    <th className="px-3 py-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {bills.map((b) => (
                    <tr key={b.id}>
                      <td className="px-3 py-2 font-medium">{b.billingMonth}</td>
                      <td className="px-3 py-2">{b.electricityKwh}</td>
                      <td className="px-3 py-2">{b.waterM3}</td>
                      <td className="px-3 py-2">
                        {Number(b.totalAmount).toLocaleString("vi-VN")} đ
                      </td>
                      <td className="px-3 py-2">{b.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
