"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";
import { Asset } from "@/types";

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [assetCode, setAssetCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [status, setStatus] = useState("AVAILABLE");

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Asset[]>("/api/assets");
      setAssets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải danh sách tài sản");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const resetForm = () => {
    setEditingId(null);
    setAssetCode("");
    setName("");
    setCategory("");
    setQuantity("1");
    setStatus("AVAILABLE");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = {
      assetCode,
      name,
      category,
      quantity: Number(quantity),
      status,
    };
    try {
      if (editingId) {
        await apiFetch(`/api/assets/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/assets", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      await fetchAssets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu tài sản");
    }
  };

  const handleEdit = (asset: Asset) => {
    setEditingId(asset.id);
    setAssetCode(asset.assetCode);
    setName(asset.name);
    setCategory(asset.category);
    setQuantity(String(asset.quantity));
    setStatus(asset.status);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/api/assets/${id}`, { method: "DELETE" });
      await fetchAssets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa mềm tài sản");
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await apiFetch(`/api/assets/${id}/restore`, { method: "PATCH" });
      await fetchAssets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khôi phục tài sản");
    }
  };

  return (
    <AdminShell title="Quản lý tài sản">
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Mã tài sản</label>
          <input
            required
            value={assetCode}
            onChange={(e) => setAssetCode(e.target.value)}
            placeholder="AST-001"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Tên tài sản</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Giường tầng"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Danh mục</label>
          <input
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Nội thất"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Số lượng</label>
          <input
            type="number"
            min={0}
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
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
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="IN_USE">IN_USE</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md cursor-pointer"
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

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Mã tài sản</th>
              <th className="px-4 py-3">Tên</th>
              <th className="px-4 py-3">Danh mục</th>
              <th className="px-4 py-3">Số lượng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                  Đang tải...
                </td>
              </tr>
            ) : assets.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                  Không có tài sản
                </td>
              </tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id} className={asset.deleted ? "bg-slate-50 text-slate-400" : ""}>
                  <td className="px-4 py-3">{asset.id}</td>
                  <td className="px-4 py-3 font-medium">{asset.assetCode}</td>
                  <td className="px-4 py-3">{asset.name}</td>
                  <td className="px-4 py-3">{asset.category}</td>
                  <td className="px-4 py-3">{asset.quantity}</td>
                  <td className="px-4 py-3">{asset.status}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(asset)}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      Sửa
                    </button>
                    {asset.deleted ? (
                      <button
                        onClick={() => handleRestore(asset.id)}
                        className="text-emerald-600 hover:underline cursor-pointer"
                      >
                        Khôi phục
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(asset.id)}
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

