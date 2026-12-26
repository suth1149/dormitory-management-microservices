"use client";

import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";
import { User } from "@/types";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = filterRole ? `?role=${encodeURIComponent(filterRole)}` : "";
      const data = await apiFetch<User[]>(`/api/users${query}`);
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  }, [filterRole]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/api/users/${id}`, { method: "DELETE" });
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa mềm người dùng");
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await apiFetch(`/api/users/${id}/restore`, { method: "PATCH" });
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khôi phục người dùng");
    }
  };

  return (
    <AdminShell title="Quản lý người dùng">
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4 flex gap-3">
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-md text-sm"
        >
          <option value="">Tất cả vai trò</option>
          <option value="ADMIN">ADMIN</option>
          <option value="STUDENT">STUDENT</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Kích hoạt</th>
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
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                  Không có người dùng
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className={u.deleted ? "bg-slate-50 text-slate-400" : ""}>
                  <td className="px-4 py-3">{u.id}</td>
                  <td className="px-4 py-3 font-medium">{u.username}</td>
                  <td className="px-4 py-3">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.role}</td>
                  <td className="px-4 py-3">{u.active ? "Active" : "Inactive"}</td>
                  <td className="px-4 py-3">{u.deleted ? "Đã xóa" : "Bình thường"}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {u.deleted ? (
                      <button
                        onClick={() => handleRestore(u.id)}
                        className="text-emerald-600 hover:underline cursor-pointer"
                      >
                        Khôi phục
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(u.id)}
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

