"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";
import { Asset, Room, User, UtilityBill } from "@/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    availableRooms: 0,
    totalRooms: 0,
    unpaidBills: 0,
    totalUsers: 0,
    totalAssets: 0,
  });
  const [recentBills, setRecentBills] = useState<UtilityBill[]>([]);
  const [serviceErrors, setServiceErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const errors: string[] = [];

      const [roomsRes, billsRes, usersRes, assetsRes] = await Promise.allSettled([
        apiFetch<Room[]>("/api/rooms"),
        apiFetch<UtilityBill[]>("/api/utility-bills"),
        apiFetch<User[]>("/api/users"),
        apiFetch<Asset[]>("/api/assets"),
      ]);

      let availableRooms = 0;
      let totalRooms = 0;
      if (roomsRes.status === "fulfilled") {
        const activeRooms = roomsRes.value.filter((r) => !r.deleted);
        totalRooms = activeRooms.length;
        availableRooms = activeRooms.filter(
          (r) => r.status === "AVAILABLE" && r.currentOccupancy < r.capacity
        ).length;
      } else {
        errors.push(`dorm-service: ${roomsRes.reason?.message || "Không khả dụng"}`);
      }

      let unpaidBills = 0;
      if (billsRes.status === "fulfilled") {
        const activeBills = billsRes.value.filter((b) => !b.deleted);
        unpaidBills = activeBills.filter((b) => b.status === "UNPAID").length;
        setRecentBills(activeBills.slice(0, 5));
      } else {
        errors.push(`utility-service: ${billsRes.reason?.message || "Không khả dụng"}`);
      }

      let totalUsers = 0;
      if (usersRes.status === "fulfilled") {
        totalUsers = usersRes.value.filter((u) => !u.deleted).length;
      } else {
        errors.push(`auth-service: ${usersRes.reason?.message || "Không khả dụng"}`);
      }

      let totalAssets = 0;
      if (assetsRes.status === "fulfilled") {
        totalAssets = assetsRes.value.filter((a) => !a.deleted).length;
      } else {
        errors.push(`asset-service: ${assetsRes.reason?.message || "Không khả dụng"}`);
      }

      setStats({
        availableRooms,
        totalRooms,
        unpaidBills,
        totalUsers,
        totalAssets,
      });
      setServiceErrors(errors);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <AdminShell title="Tổng quan hệ thống">
      {serviceErrors.length > 0 && (
        <div className="mb-5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800 space-y-1">
          <div className="font-semibold">Một số service chưa phản hồi:</div>
          <ul className="list-disc list-inside text-xs">
            {serviceErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500">🏢 Phòng trống</div>
          <div className="text-3xl font-bold text-slate-900 mt-2">
            {loading ? "..." : `${stats.availableRooms} / ${stats.totalRooms}`}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500">⚡ Hóa đơn UNPAID</div>
          <div className="text-3xl font-bold text-amber-600 mt-2">
            {loading ? "..." : stats.unpaidBills}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500">👥 Người dùng</div>
          <div className="text-3xl font-bold text-blue-600 mt-2">
            {loading ? "..." : stats.totalUsers}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500">🧰 Tài sản</div>
          <div className="text-3xl font-bold text-emerald-600 mt-2">
            {loading ? "..." : stats.totalAssets}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 font-semibold text-slate-800 text-sm">
          Hóa đơn điện nước gần đây
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Room ID</th>
                <th className="px-4 py-2.5">Tháng</th>
                <th className="px-4 py-2.5">Tổng tiền</th>
                <th className="px-4 py-2.5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-center text-slate-500">
                    Đang tải...
                  </td>
                </tr>
              ) : recentBills.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-center text-slate-500">
                    Chưa có hóa đơn
                  </td>
                </tr>
              ) : (
                recentBills.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-2.5">{b.roomId}</td>
                    <td className="px-4 py-2.5 font-medium">{b.billingMonth}</td>
                    <td className="px-4 py-2.5">
                      {Number(b.totalAmount).toLocaleString("vi-VN")} đ
                    </td>
                    <td className="px-4 py-2.5">{b.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
