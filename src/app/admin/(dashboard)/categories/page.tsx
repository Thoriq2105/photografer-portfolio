"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import { sanitizeSlug } from "@/lib/upload-validation";
import { useToast } from "@/components/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import type { Category } from "@/types/database";

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const data = (await res.json()) as { categories?: Category[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memuat kategori.");
      const list = data.categories ?? [];
      setCategories(list);
      if (!editingId) {
        setSortOrder(list.length + 1);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat kategori.", "error");
    } finally {
      setLoading(false);
    }
  }, [editingId, showToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSortOrder(categories.length + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSlug = sanitizeSlug(slug || cleanName);
    if (!cleanName || !cleanSlug) {
      showToast("Nama dan slug kategori wajib diisi.", "error");
      return;
    }

    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          slug: cleanSlug,
          sort_order: Number(sortOrder) || 0,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan kategori.");

      showToast(
        editingId ? "Kategori berhasil diperbarui." : "Kategori baru berhasil ditambahkan.",
        "success"
      );
      resetForm();
      await loadCategories();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan kategori.", "error");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setSortOrder(cat.sort_order);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menghapus kategori.");

      showToast("Kategori berhasil dihapus.", "success");
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      await loadCategories();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus kategori.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
          Category Management
        </h1>
        <p className="mt-1 text-sm text-[#6C5A4C]">
          Tambah, ubah, hapus, dan atur urutan kategori untuk Photo Archive & Proyek.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1D1510]">
            {editingId ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6C5A4C] hover:text-[#1D1510]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Batal Edit</span>
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="text-xs font-semibold text-[#5D4B3E]">Nama Kategori</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(sanitizeSlug(e.target.value));
              }}
              placeholder="Mis. Editorial Portrait"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#5D4B3E]">Slug URL</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(sanitizeSlug(e.target.value))}
              placeholder="editorial-portrait"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-[#8A4B1F] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-xs font-semibold text-[#5D4B3E]">Urutan</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number.parseInt(e.target.value || "0", 10))}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B1C0B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#522710] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : editingId ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>{editingId ? "Simpan Perubahan" : "Tambah Kategori"}</span>
          </button>
        </div>
      </form>

      <section className="overflow-hidden rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0]">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#7D6B5D]">Memuat kategori...</div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#7D6B5D]">Belum ada kategori.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[#E5D8C7] bg-[#F4ECE0] text-[11px] font-semibold uppercase tracking-wider text-[#6C5A4C]">
                <tr>
                  <th className="px-5 py-3.5">Urutan</th>
                  <th className="px-5 py-3.5">Nama</th>
                  <th className="px-5 py-3.5">Slug</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE4D4]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/60">
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#8A4B1F]">
                      #{cat.sort_order}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#1D1510]">{cat.name}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#6C5A4C]">{cat.slug}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="rounded-full border border-[#D8C8B4] bg-white px-3 py-1.5 text-xs font-medium text-[#3B1C0B] hover:bg-[#EFE4D4]"
                        >
                          <Edit3 className="inline h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="inline h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Kategori?"
        description={`Kategori "${deleteTarget?.name || ""}" akan dihapus. Foto atau proyek yang memakainya akan menjadi Tanpa Kategori.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
