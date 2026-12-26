"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";
import { UtilityBill } from "@/types";

export default function BillsPage() {
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [filterRoomId, setFilterRoomId] = useState("");
  const [filterMonth, setFilterMonth] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [roomId, setRoomId] = useState("1");
  const [billingMonth, setBillingMonth] = useState("2027-01");
  const [electricityKwh, setElectricityKwh] = useState("100");
  const [waterM3, setWaterM3] = useState("10");
  const [totalAmount, setTotalAmount] = useState("500000");
  const [status, setStatus] = useState("UNPAID");

  const fetchBills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterRoomId) params.set("roomId", filterRoomId);
      if (filterMonth) params.set("billingMonth", filterMonth);
      if (filterStatus) params.set("status", filterStatus);
      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await apiFetch<UtilityBill[]>(`/api/utility-bills${query}`);
      setBills(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải hóa đơn");
    } finally {
      setLoading(false);
    }
  }, [filterRoomId, filterMonth, filterStatus]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      const created = await apiFetch<UtilityBill>("/api/utility-bills", {
        method: "POST",
        body: JSON.stringify({
          roomId: Number(roomId),
          billingMonth,
          electricityKwh: Number(electricityKwh),
          waterM3: Number(waterM3),
          totalAmount: Number(totalAmount),
          status,
        }),
      });
      setSuccessMsg(
        `Đã tạo hóa đơn #${created.id} (Phòng ${created.roomId}, tháng ${created.billingMonth}) và kích hoạt sự kiện RabbitMQ.`
      );
      await fetchBills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tạo hóa đơn");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/api/utility-bills/${id}`, { method: "DELETE" });
      await fetchBills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa mềm hóa đơn");
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await apiFetch(`/api/utility-bills/${id}/restore`, { method: "PATCH" });
      await fetchBills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khôi phục hóa đơn");
    }
  };

  return (
    <AdminShell title="Quản lý hóa đơn điện nước">
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white p-4 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-7 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Room ID</label>
          <input
            type="number"
            min={1}
            required
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Tháng (YYYY-MM)</label>
          <input
            required
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            placeholder="2027-01"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Điện (kWh)</label>
          <input
            type="number"
            min={0}
            required
            value={electricityKwh}
            onChange={(e) => setElectricityKwh(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Nước (m3)</label>
          <input
            type="number"
            min={0}
            required
            value={waterM3}
            onChange={(e) => setWaterM3(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Tổng tiền</label>
          <input
            type="number"
            min={0}
            step="0.01"
            required
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Trạng thái</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          >
            <option value="UNPAID">UNPAID</option>
            <option value="PAID">PAID</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md cursor-pointer"
        >
          Tạo hóa đơn
        </button>
      </form>

      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4 flex flex-wrap gap-3">
        <input
          type="number"
          value={filterRoomId}
          onChange={(e) => setFilterRoomId(e.target.value)}
          placeholder="Lọc Room ID..."
          className="px-3 py-1.5 border border-slate-300 rounded-md text-sm w-36"
        />
        <input
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          placeholder="Lọc tháng (2027-01)..."
          className="px-3 py-1.5 border border-slate-300 rounded-md text-sm w-44"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-md text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="UNPAID">UNPAID</option>
          <option value="PAID">PAID</option>
          <option value="OVERDUE">OVERDUE</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Room ID</th>
              <th className="px-4 py-3">Tháng</th>
              <th className="px-4 py-3">Điện (kWh)</th>
              <th className="px-4 py-3">Nước (m3)</th>
              <th className="px-4 py-3">Tổng tiền</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                  Đang tải...
                </td>
              </tr>
            ) : bills.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                  Không có hóa đơn
                </td>
              </tr>
            ) : (
              bills.map((bill) => (
                <tr key={bill.id} className={bill.deleted ? "bg-slate-50 text-slate-400" : ""}>
                  <td className="px-4 py-3">{bill.id}</td>
                  <td className="px-4 py-3">{bill.roomId}</td>
                  <td className="px-4 py-3 font-medium">{bill.billingMonth}</td>
                  <td className="px-4 py-3">{bill.electricityKwh}</td>
                  <td className="px-4 py-3">{bill.waterM3}</td>
                  <td className="px-4 py-3">{Number(bill.totalAmount).toLocaleString("vi-VN")} đ</td>
                  <td className="px-4 py-3">{bill.status}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {bill.deleted ? (
                      <button
                        onClick={() => handleRestore(bill.id)}
                        className="text-emerald-600 hover:underline cursor-pointer"
                      >
                        Khôi phục
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(bill.id)}
                        className="text-red-600 hover:underline cursor-pointer"
                      >
                        Xóa mềm
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

