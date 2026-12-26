"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";
import { Room } from "@/types";

const STATUS_BADGE: Record<string, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FULL: "bg-amber-50 text-amber-700 border-amber-200",
  MAINTENANCE: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [trashRooms, setTrashRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "TRASH">("ACTIVE");

  const [searchCode, setSearchCode] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterBuilding, setFilterBuilding] = useState("");
  const [filterFloor, setFilterFloor] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [roomCode, setRoomCode] = useState("");
  const [building, setBuilding] = useState("A");
  const [floor, setFloor] = useState("1");
  const [capacity, setCapacity] = useState("4");
  const [currentOccupancy, setCurrentOccupancy] = useState("0");
  const [status, setStatus] = useState("AVAILABLE");

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set("status", filterStatus);
      if (filterBuilding) params.set("building", filterBuilding);
      if (filterFloor) params.set("floor", filterFloor);
      const query = params.toString() ? `?${params.toString()}` : "";
      const [activeData, trashData] = await Promise.all([
        apiFetch<Room[]>(`/api/rooms${query}`),
        apiFetch<Room[]>("/api/rooms/trash"),
      ]);
      setRooms(activeData);
      setTrashRooms(trashData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải danh sách phòng");
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterBuilding, filterFloor]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const occupancyNum = Number(currentOccupancy || 0);
  const capacityNum = Number(capacity || 0);
  const occupancyInvalid = occupancyNum > capacityNum;

  const resetForm = () => {
    setEditingId(null);
    setRoomCode("");
    setBuilding("A");
    setFloor("1");
    setCapacity("4");
    setCurrentOccupancy("0");
    setStatus("AVAILABLE");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (occupancyInvalid) {
      setError(
        `Số người đang ở (${occupancyNum}) không được vượt quá sức chứa của phòng (${capacityNum}).`
      );
      return;
    }
    setError(null);
    setSuccessMsg(null);
    const payload = {
      roomCode,
      building,
      floor: Number(floor),
      capacity: capacityNum,
      currentOccupancy: occupancyNum,
      status,
    };
    try {
      if (editingId) {
        await apiFetch(`/api/rooms/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccessMsg(`Đã cập nhật phòng ${roomCode} thành công.`);
      } else {
        await apiFetch("/api/rooms", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMsg(`Đã thêm phòng ${roomCode} thành công.`);
      }
      resetForm();
      await fetchRooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu phòng");
    }
  };

  const handleEdit = (room: Room) => {
    setError(null);
    setSuccessMsg(null);
    setEditingId(room.id);
    setRoomCode(room.roomCode);
    setBuilding(room.building);
    setFloor(String(room.floor));
    setCapacity(String(room.capacity));
    setCurrentOccupancy(String(room.currentOccupancy));
    setStatus(room.status);
  };

  const handleSoftDelete = async (id: number) => {
    setError(null);
    setSuccessMsg(null);
    try {
      await apiFetch(`/api/rooms/${id}`, { method: "DELETE" });
      setSuccessMsg("Đã chuyển phòng vào thùng rác.");
      await fetchRooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa mềm phòng");
    }
  };

  const handleRestore = async (id: number) => {
    setError(null);
    setSuccessMsg(null);
    try {
      await apiFetch(`/api/rooms/${id}/restore`, { method: "PATCH" });
      setSuccessMsg("Đã khôi phục phòng thành công.");
      await fetchRooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khôi phục phòng");
    }
  };

  const handlePermanentDelete = async (id: number, code: string) => {
    if (!window.confirm(`Xóa vĩnh viễn phòng ${code}? Thao tác này không thể hoàn tác.`)) {
      return;
    }
    setError(null);
    setSuccessMsg(null);
    try {
      await apiFetch(`/api/rooms/${id}/permanent`, { method: "DELETE" });
      setSuccessMsg(`Đã xóa vĩnh viễn phòng ${code}.`);
      await fetchRooms();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể xóa vĩnh viễn (có thể phòng vẫn còn giường hoặc dữ liệu liên quan)."
      );
    }
  };

  const activeRooms = rooms.filter((r) => !r.deleted);
  const displayedRooms = (activeTab === "ACTIVE" ? activeRooms : trashRooms).filter((r) =>
    searchCode ? r.roomCode.toLowerCase().includes(searchCode.toLowerCase()) : true
  );

  return (
    <AdminShell title="Quản lý phòng ở">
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
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6"
      >
        <div className="text-sm font-semibold text-slate-800 mb-3">
          {editingId ? `Đang sửa phòng #${editingId}` : "Thêm phòng mới"}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-7 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Mã phòng</label>
            <input
              required
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              placeholder="A101"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Tòa nhà</label>
            <input
              required
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              placeholder="A"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Tầng</label>
            <input
              type="number"
              min={1}
              required
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Sức chứa</label>
            <input
              type="number"
              min={Math.max(1, occupancyNum)}
              required
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Đang ở</label>
            <input
              type="number"
              min={0}
              required
              value={currentOccupancy}
              onChange={(e) => setCurrentOccupancy(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Trạng thái</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black"
            >
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="FULL">FULL</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={occupancyInvalid}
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
        </div>
        {occupancyInvalid && (
          <p className="mt-2 text-xs text-red-600 font-medium">
            Số người đang ở ({occupancyNum}) không được vượt quá sức chứa của phòng ({capacityNum}).
          </p>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("ACTIVE")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border cursor-pointer ${
              activeTab === "ACTIVE"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            Danh sách phòng ({activeRooms.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("TRASH")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border cursor-pointer ${
              activeTab === "TRASH"
                ? "bg-slate-800 text-white border-slate-800"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            Thùng rác ({trashRooms.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            placeholder="Tìm mã phòng..."
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black bg-white"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black bg-white"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="FULL">FULL</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
          </select>
          <input
            value={filterBuilding}
            onChange={(e) => setFilterBuilding(e.target.value)}
            placeholder="Tòa..."
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black bg-white w-24"
          />
          <input
            type="number"
            value={filterFloor}
            onChange={(e) => setFilterFloor(e.target.value)}
            placeholder="Tầng..."
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm text-black bg-white w-24"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Mã phòng</th>
              <th className="px-4 py-3">Tòa / Tầng</th>
              <th className="px-4 py-3">Lấp đầy</th>
              <th className="px-4 py-3">Trạng thái</th>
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
            ) : displayedRooms.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  {activeTab === "TRASH" ? "Thùng rác trống" : "Không có dữ liệu phòng"}
                </td>
              </tr>
            ) : (
              displayedRooms.map((room) => (
                <tr key={room.id} className={room.deleted ? "bg-slate-50 text-slate-500" : ""}>
                  <td className="px-4 py-3">{room.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{room.roomCode}</td>
                  <td className="px-4 py-3">
                    Tòa {room.building} - Tầng {room.floor}
                  </td>
                  <td className="px-4 py-3">
                    {room.currentOccupancy} / {room.capacity}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${
                        STATUS_BADGE[room.status] || "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {room.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    {room.deleted ? (
                      <>
                        <button
                          onClick={() => handleRestore(room.id)}
                          className="text-emerald-600 hover:underline font-medium cursor-pointer"
                        >
                          Khôi phục
                        </button>
                        <button
                          onClick={() => handlePermanentDelete(room.id, room.roomCode)}
                          className="text-red-600 hover:underline font-medium cursor-pointer"
                        >
                          Xóa vĩnh viễn
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(room)}
                          className="text-blue-600 hover:underline font-medium cursor-pointer"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleSoftDelete(room.id)}
                          className="text-red-600 hover:underline font-medium cursor-pointer"
                        >
                          Xóa mềm
                        </button>
                      </>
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
