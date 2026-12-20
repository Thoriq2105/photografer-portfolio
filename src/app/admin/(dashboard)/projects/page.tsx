"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { uploadImageViaServer } from "@/lib/upload-client";
import { sanitizeSlug } from "@/lib/upload-validation";
import { useToast } from "@/components/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import type { Category, Project, ProjectGalleryItem, PublishStatus } from "@/types/database";

export default function AdminProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [year, setYear] = useState(2026);
  const [location, setLocation] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [gallery, setGallery] = useState<ProjectGalleryItem[]>([]);
  const [status, setStatus] = useState<PublishStatus>("published");
  const [sortOrder, setSortOrder] = useState(1);

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      const data = (await res.json()) as {
        projects?: Project[];
        categories?: Category[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Gagal memuat proyek.");
      setProjects(data.projects ?? []);
      setCategories(data.categories ?? []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat proyek.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setDescription("");
    setCategoryId(categories[0]?.id ?? "");
    setYear(new Date().getFullYear());
    setLocation("");
    setCoverUrl("");
    setGallery([]);
    setStatus("published");
    setSortOrder(projects.length + 1);
    setFormOpen(true);
  };

  const openEditForm = (proj: Project) => {
    setEditingId(proj.id);
    setTitle(proj.title);
    setSlug(proj.slug);
    setDescription(proj.description);
    setCategoryId(proj.category_id ?? "");
    setYear(proj.year);
    setLocation(proj.location ?? "");
    setCoverUrl(proj.cover_url);
    setGallery(Array.isArray(proj.gallery_urls) ? proj.gallery_urls : []);
    setStatus(proj.status);
    setSortOrder(proj.sort_order);
    setFormOpen(true);
  };

  const handleUploadCover = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const uploaded = await uploadImageViaServer(file, "projects");
      setCoverUrl(uploaded.url);
      showToast("Cover proyek berhasil diupload.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal upload cover.", "error");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleUploadGallery = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploadedItems: ProjectGalleryItem[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadImageViaServer(file, "projects");
        uploadedItems.push({ url: res.url, storage_path: res.path, caption: "" });
      }
      setGallery((prev) => [...prev, ...uploadedItems]);
      showToast(`${uploadedItems.length} foto ditambahkan ke galeri proyek.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal upload galeri.", "error");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanSlug = sanitizeSlug(slug || cleanTitle);
    if (!cleanTitle || !cleanSlug || !coverUrl.trim()) {
      showToast("Judul, slug, dan cover proyek wajib diisi.", "error");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          slug: cleanSlug,
          description: description.trim(),
          category_id: categoryId || null,
          year: Number(year) || 2026,
          location: location.trim() || null,
          cover_url: coverUrl.trim(),
          gallery_urls: gallery,
          status,
          sort_order: Number(sortOrder) || 0,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan proyek.");

      showToast(
        editingId ? "Proyek berhasil diperbarui." : "Proyek baru berhasil dibuat.",
        "success"
      );
      setFormOpen(false);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan proyek.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menghapus proyek.");

      showToast("Proyek berhasil dihapus.", "success");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus proyek.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
            Project Management
          </h1>
          <p className="mt-1 text-sm text-[#6C5A4C]">
            Buat dan kelola halaman cerita proyek fotografi lengkap dengan cover & galeri.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#3B1C0B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#522710]"
        >
          <Plus className="h-4 w-4" />
          <span>Buat Proyek Baru</span>
        </button>
      </div>

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setFormOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5D8C7] pb-3">
              <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold">
                {editingId ? "Edit Proyek" : "Proyek Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-full p-1.5 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Judul Proyek</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!editingId) setSlug(sanitizeSlug(e.target.value));
                    }}
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Slug URL</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(sanitizeSlug(e.target.value))}
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 font-mono text-xs focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5D4B3E]">Deskripsi Proyek</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Kategori</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-2.5 py-2.5 text-xs focus:border-[#8A4B1F] focus:outline-none"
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
                  <label className="text-xs font-semibold text-[#5D4B3E]">Tahun</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number.parseInt(e.target.value || "2026", 10))}
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 text-xs focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PublishStatus)}
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-2.5 py-2.5 text-xs focus:border-[#8A4B1F] focus:outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5D4B3E]">Urutan</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number.parseInt(e.target.value || "0", 10))}
                    className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 text-xs focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5D4B3E]">Lokasi (opsional)</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Mis. Yogyakarta, Indonesia"
                  className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 focus:border-[#8A4B1F] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5D4B3E]">Cover Proyek</label>
                <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8C8B4] bg-white px-4 py-2 text-xs font-semibold text-[#3B1C0B] hover:bg-[#EFE4D4]">
                    {uploadingCover ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3.5 w-3.5" />
                    )}
                    <span>{uploadingCover ? "Mengupload..." : "Upload Cover"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleUploadCover(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    required
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="Atau tempel URL gambar cover"
                    className="flex-1 rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2 text-xs focus:border-[#8A4B1F] focus:outline-none"
                  />
                </div>
                {coverUrl && (
                  <div className="relative mt-2.5 h-36 w-full overflow-hidden rounded-2xl border border-[#DFD1BE]">
                    <Image src={coverUrl} alt="Cover preview" fill className="object-cover" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#5D4B3E]">
                    Galeri Foto Proyek ({gallery.length})
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D8C8B4] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3B1C0B] hover:bg-[#EFE4D4]">
                    {uploadingGallery ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    <span>{uploadingGallery ? "Mengupload..." : "Tambah Foto Galeri"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        handleUploadGallery(e.target.files);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {gallery.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {gallery.map((item, idx) => (
                      <div
                        key={item.url + idx}
                        className="flex items-center gap-3 rounded-2xl border border-[#DFD1BE] bg-white p-2.5"
                      >
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                          <Image src={item.url} alt="" fill className="object-cover" />
                        </div>
                        <input
                          type="text"
                          value={item.caption ?? ""}
                          onChange={(e) =>
                            setGallery((prev) =>
                              prev.map((g, gi) =>
                                gi === idx ? { ...g, caption: e.target.value } : g
                              )
                            )
                          }
                          placeholder="Keterangan foto (opsional)"
                          className="flex-1 rounded-xl border border-[#EFE4D4] px-2.5 py-1.5 text-xs focus:border-[#8A4B1F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGallery((prev) => prev.filter((_, gi) => gi !== idx))
                          }
                          className="rounded-full p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-full border border-[#D8C8B4] bg-white px-4 py-2 text-xs font-semibold text-[#3B1C0B]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving || uploadingCover || uploadingGallery}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3B1C0B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#522710] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>{saving ? "Menyimpan..." : "Simpan Proyek"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-60 animate-pulse rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0]"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-12 text-center text-sm text-[#7D6B5D]">
          Belum ada proyek fotografi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {projects.map((proj) => (
            <article
              key={proj.id}
              className="overflow-hidden rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] shadow-xs"
            >
              <div className="relative aspect-[16/9] bg-[#EAE0D2]">
                <Image
                  src={proj.cover_url}
                  alt={proj.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
                <span
                  className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    proj.status === "published"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 text-white"
                  }`}
                >
                  {proj.status === "published" ? "Published" : "Draft"}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#8A4B1F]">
                      {proj.category?.name || "Proyek"} · {proj.year} · Urutan #{proj.sort_order}
                    </p>
                    <h3 className="mt-0.5 font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1D1510]">
                      {proj.title}
                    </h3>
                  </div>
                  {proj.status === "published" && (
                    <Link
                      href={`/projects/${proj.slug}`}
                      target="_blank"
                      className="rounded-full border border-[#D8C8B4] bg-white p-2 text-[#3B1C0B] hover:bg-[#EFE4D4]"
                      title="Lihat halaman proyek"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6C5A4C]">
                  {proj.description}
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-[#EAE0D2] pt-3">
                  <button
                    type="button"
                    onClick={() => openEditForm(proj)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D8C8B4] bg-white py-2 text-xs font-semibold text-[#3B1C0B] hover:bg-[#EFE4D4]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit Proyek</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Proyek?"
        description={`Proyek "${deleteTarget?.title || ""}" akan dihapus permanen.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
