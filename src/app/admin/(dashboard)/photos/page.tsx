"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Check,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { uploadImageViaServer } from "@/lib/upload-client";
import { validateImageFile } from "@/lib/upload-validation";
import { useToast } from "@/components/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import type { Category, Photo, PublishStatus } from "@/types/database";

interface StagedUploadItem {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  category_id: string;
  taken_at: string;
  location: string;
  status: PublishStatus;
  is_featured: boolean;
}

export default function AdminPhotosPage() {
  const { showToast } = useToast();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [staged, setStaged] = useState<StagedUploadItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const [editing, setEditing] = useState<Photo | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Photo | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/photos");
      const data = (await res.json()) as {
        photos?: Photo[];
        categories?: Category[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Gagal memuat foto.");
      setPhotos(data.photos ?? []);
      setCategories(data.categories ?? []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat foto.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const nextItems: StagedUploadItem[] = [];

    for (const file of Array.from(files)) {
      const check = validateImageFile(file);
      if (!check.valid) {
        showToast(check.error || "File tidak valid", "error");
        continue;
      }
      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: cleanName,
        description: "",
        category_id: categories[0]?.id ?? "",
        taken_at: "",
        location: "",
        status: "published",
        is_featured: false,
      });
    }

    setStaged((prev) => [...prev, ...nextItems]);
  };

  const removeStagedItem = (id: string) => {
    setStaged((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const updateStagedItem = (id: string, patch: Partial<StagedUploadItem>) => {
    setStaged((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleUploadAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (staged.length === 0) return;

    setUploading(true);
    try {
      let successCount = 0;

      for (let i = 0; i < staged.length; i++) {
        const item = staged[i];
        const uploaded = await uploadImageViaServer(item.file, "photos");

        const res = await fetch("/api/admin/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: item.title.trim() || "Untitled Frame",
            description: item.description.trim(),
            image_url: uploaded.url,
            storage_path: uploaded.path,
            category_id: item.category_id || null,
            taken_at: item.taken_at || null,
            location: item.location.trim() || null,
            status: item.status,
            is_featured: item.is_featured,
            sort_order: photos.length + i + 1,
          }),
        });

        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Gagal menyimpan foto ke database.");

        URL.revokeObjectURL(item.previewUrl);
        successCount++;
      }

      setStaged([]);
      showToast(`${successCount} foto berhasil diupload ke Cloudinary!`, "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload gagal.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);

    try {
      const res = await fetch(`/api/admin/photos/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editing.title.trim(),
          description: editing.description.trim(),
          category_id: editing.category_id || null,
          taken_at: editing.taken_at || null,
          location: editing.location?.trim() || null,
          status: editing.status,
          is_featured: editing.is_featured,
          sort_order: Number(editing.sort_order) || 0,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui foto.");

      showToast("Perubahan foto berhasil disimpan.", "success");
      setEditing(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui foto.", "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/photos/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menghapus foto.");

      showToast("Foto berhasil dihapus.", "success");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus foto.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
          Photo Management
        </h1>
        <p className="mt-1 text-sm text-[#6C5A4C]">
          Upload satu atau banyak foto ke Cloudinary, pratinjau sebelum publish, dan kelola arsip.
        </p>
      </div>

      {/* Multi-File Upload Box */}
      <section className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CDB9A2] bg-white/70 px-6 py-10 text-center transition hover:border-[#8A4B1F] hover:bg-white">
          <UploadCloud className="h-9 w-9 text-[#8A4B1F]" />
          <p className="mt-3 text-sm font-semibold text-[#1D1510]">
            Klik untuk pilih satu atau banyak foto sekaligus
          </p>
          <p className="mt-1 text-xs text-[#7D6B5D]">
            Format: JPG, PNG, atau WEBP · Maksimal 10 MB per file
          </p>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>

        {staged.length > 0 && (
          <form onSubmit={handleUploadAll} className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#1D1510]">
                Pratinjau Sebelum Upload ({staged.length} file)
              </h2>
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-full bg-[#3B1C0B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#522710] disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>{uploading ? "Mengupload..." : `Upload & Simpan (${staged.length})`}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {staged.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#DFD1BE] bg-white p-4 sm:flex-row"
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[#EFE4D4] sm:w-36">
                    <img
                      src={item.previewUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeStagedItem(item.id)}
                      className="absolute top-2 right-2 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-2.5 text-xs">
                    <input
                      type="text"
                      required
                      value={item.title}
                      onChange={(e) => updateStagedItem(item.id, { title: e.target.value })}
                      placeholder="Judul foto"
                      className="w-full rounded-xl border border-[#DFD1BE] px-3 py-2 text-sm font-medium focus:border-[#8A4B1F] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={item.category_id}
                        onChange={(e) =>
                          updateStagedItem(item.id, { category_id: e.target.value })
                        }
                        className="rounded-xl border border-[#DFD1BE] px-2.5 py-2 focus:border-[#8A4B1F] focus:outline-none"
                      >
                        <option value="">Tanpa Kategori</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateStagedItem(item.id, {
                            status: e.target.value as PublishStatus,
                          })
                        }
                        className="rounded-xl border border-[#DFD1BE] px-2.5 py-2 focus:border-[#8A4B1F] focus:outline-none"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={item.taken_at}
                        onChange={(e) =>
                          updateStagedItem(item.id, { taken_at: e.target.value })
                        }
                        className="rounded-xl border border-[#DFD1BE] px-2.5 py-2 focus:border-[#8A4B1F] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={item.location}
                        onChange={(e) =>
                          updateStagedItem(item.id, { location: e.target.value })
                        }
                        placeholder="Lokasi (opsional)"
                        className="rounded-xl border border-[#DFD1BE] px-2.5 py-2 focus:border-[#8A4B1F] focus:outline-none"
                      />
                    </div>
                    <label className="flex items-center gap-2 pt-1 text-xs font-medium text-[#4C3D32]">
                      <input
                        type="checkbox"
                        checked={item.is_featured}
                        onChange={(e) =>
                          updateStagedItem(item.id, { is_featured: e.target.checked })
                        }
                        className="rounded accent-[#3B1C0B]"
                      />
                      <span>Tandai sebagai foto unggulan</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </form>
        )}
      </section>

      {/* Existing Photos Grid */}
      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1D1510]">
          Daftar Foto ({photos.length})
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0]"
              />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-12 text-center text-sm text-[#7D6B5D]">
            Belum ada foto tersimpan di database.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <article
                key={photo.id}
                className="overflow-hidden rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] shadow-xs transition hover:shadow-md"
              >
                <div className="relative aspect-[4/3] bg-[#EAE0D2]">
                  <Image
                    src={photo.image_url}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                        photo.status === "published"
                          ? "bg-emerald-600 text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {photo.status === "published" ? "Published" : "Draft"}
                    </span>
                    {photo.is_featured && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3B1C0B] text-[#F3C89B]">
                        <Star className="h-3 w-3 fill-current" />
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-[#1D1510]">
                        {photo.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#7D6B5D]">
                        {photo.category?.name || "Tanpa Kategori"} · Urutan #{photo.sort_order}
                      </p>
                      {photo.location && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#8A7666]">
                          <MapPin className="h-3 w-3" />
                          <span>{photo.location}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#EAE0D2] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditing(photo)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D8C8B4] bg-white py-2 text-xs font-semibold text-[#3B1C0B] transition hover:bg-[#EFE4D4]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(photo)}
                      className="flex items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5D8C7] pb-3">
              <h3 className="font-[family-name:var(--font-serif)] text-2xl font-semibold">
                Edit Foto
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-sm">
              <div>
                <label className="text-xs font-semibold text-[#5D4B3E]">Judul Foto</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5D4B3E]">Deskripsi</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Kategori</label>
                  <select
                    value={editing.category_id ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, category_id: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as PublishStatus })
                    }
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Tanggal</label>
                  <input
                    type="date"
                    value={editing.taken_at ? String(editing.taken_at).slice(0, 10) : ""}
                    onChange={(e) =>
                      setEditing({ ...editing, taken_at: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 text-xs focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Lokasi</label>
                  <input
                    type="text"
                    value={editing.location ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, location: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Urutan</label>
                  <input
                    type="number"
                    value={editing.sort_order}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        sort_order: Number.parseInt(e.target.value || "0", 10),
                      })
                    }
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs font-medium text-[#4C3D32]">
                <input
                  type="checkbox"
                  checked={editing.is_featured}
                  onChange={(e) =>
                    setEditing({ ...editing, is_featured: e.target.checked })
                  }
                  className="rounded accent-[#3B1C0B]"
                />
                <span>Tandai sebagai foto unggulan</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-[#D8C8B4] bg-white px-4 py-2 text-xs font-semibold text-[#3B1C0B]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3B1C0B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#522710] disabled:opacity-50"
              >
                {savingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                <span>{savingEdit ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Foto?"
        description={`Foto "${deleteTarget?.title || ""}" akan dihapus permanen dari database dan Cloudinary.`}
        confirmLabel="Ya, Hapus"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
