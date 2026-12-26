"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";
import { Bed, Room } from "@/types";

export default function BedsPage() {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterRoomId, setFilterRoomId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [bedCode, setBedCode] = useState("");
  const [roomId, setRoomId] = useState("");
  const [status, setStatus] = useState("AVAILABLE");

  const fetchRooms = useCallback(async () => {
    try {
      const data = await apiFetch<Room[]>("/api/rooms");
      const activeRooms = data.filter((r) => !r.deleted);
      setRooms(activeRooms);
      if (activeRooms.length > 0 && !roomId) {
        setRoomId(String(activeRooms[0].id));
      }
    } catch {
      // ignore room fetch error here; beds fetch will report if service is down
    }
  }, [roomId]);

  const fetchBeds = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterRoomId) params.set("roomId", filterRoomId);
      if (filterStatus) params.set("status", filterStatus);
      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await apiFetch<Bed[]>(`/api/beds${query}`);
      setBeds(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải danh sách giường");
    } finally {
      setLoading(false);
    }
  }, [filterRoomId, filterStatus]);

  useEffect(() => {
    fetchRooms();
    fetchBeds();
  }, [fetchRooms, fetchBeds]);

  const resetForm = () => {
    setEditingId(null);
    setBedCode("");
    setRoomId(rooms.length > 0 ? String(rooms[0].id) : "");
    setStatus("AVAILABLE");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!roomId) {
      setError("Vui lòng tạo phòng trước khi thêm giường.");
      return;
    }
    setError(null);
    const payload = {
      bedCode,
      roomId: Number(roomId),
      status,
    };
    try {
      if (editingId) {
        await apiFetch(`/api/beds/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/beds", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      await fetchBeds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu giường");
    }
  };

  const handleEdit = (bed: Bed) => {
    setEditingId(bed.id);
    setBedCode(bed.bedCode);
    setRoomId(String(bed.roomId));
    setStatus(bed.status);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/api/beds/${id}`, { method: "DELETE" });
      await fetchBeds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa mềm giường");
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await apiFetch(`/api/beds/${id}/restore`, { method: "PATCH" });
      await fetchBeds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khôi phục giường");
    }
  };

  const roomLabel = (id: number) => {
    const r = rooms.find((item) => item.id === id);
    return r ? `${r.roomCode} (Tòa ${r.building} - Tầng ${r.floor})` : `Room #${id}`;
  };

  return (
    <AdminShell title="Quản lý giường">
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {rooms.length === 0 && (
        <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          Chưa có phòng nào. Vui lòng tạo phòng ở mục <strong>Phòng ở</strong> trước khi thêm giường.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Mã giường</label>
          <input
            required
            value={bedCode}
            onChange={(e) => setBedCode(e.target.value)}
            placeholder="A101-B3"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Phòng</label>
          <select
            required
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            disabled={rooms.length === 0}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
          >
            {rooms.length === 0 ? (
              <option value="">Chưa có phòng</option>
            ) : (
              rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.roomCode} - Tòa {r.building} - Tầng {r.floor} ({r.status})
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Trạng thái</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
          >
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="OCCUPIED">OCCUPIED</option>
            <option value="RESERVED">RESERVED</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={rooms.length === 0}
            className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-md cursor-pointer"
          >
            {editingId ? "Cập nhật" : "Thêm"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm rounded-md cursor-pointer"
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4 flex flex-wrap gap-3">
        <select
          value={filterRoomId}
          onChange={(e) => setFilterRoomId(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
        >
          <option value="">Tất cả phòng</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.roomCode} (Tòa {r.building})
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="AVAILABLE">AVAILABLE</option>
          <option value="OCCUPIED">OCCUPIED</option>
          <option value="RESERVED">RESERVED</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Mã giường</th>
              <th className="px-4 py-3">Phòng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Đã xóa</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Đang tải...
                </td>
              </tr>
            ) : beds.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Không có dữ liệu giường
                </td>
              </tr>
            ) : (
              beds.map((bed) => (
                <tr key={bed.id} className={bed.deleted ? "bg-slate-50 text-slate-400" : ""}>
                  <td className="px-4 py-3">{bed.id}</td>
                  <td className="px-4 py-3 font-medium">{bed.bedCode}</td>
                  <td className="px-4 py-3">{roomLabel(bed.roomId)}</td>
                  <td className="px-4 py-3">{bed.status}</td>
                  <td className="px-4 py-3">{bed.deleted ? "Đã xóa" : "Hoạt động"}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(bed)}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      Sửa
                    </button>
                    {bed.deleted ? (
                      <button
                        onClick={() => handleRestore(bed.id)}
                        className="text-emerald-600 hover:underline cursor-pointer"
                      >
                        Khôi phục
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(bed.id)}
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
