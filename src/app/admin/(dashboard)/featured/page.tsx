"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Loader2, Plus, Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import type { FeaturedWork, Photo, Project } from "@/types/database";

export default function AdminFeaturedPage() {
  const { showToast } = useToast();
  const [featured, setFeatured] = useState<FeaturedWork[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [sourceType, setSourceType] = useState<"project" | "photo">("project");
  const [selectedId, setSelectedId] = useState("");
  const [customTitle, setCustomTitle] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/featured");
      const data = (await res.json()) as {
        featured?: FeaturedWork[];
        projects?: Project[];
        photos?: Photo[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Gagal memuat karya unggulan.");
      setFeatured(data.featured ?? []);
      setProjects(data.projects ?? []);
      setPhotos(data.photos ?? []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat karya unggulan.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddFeatured = async (e: React.FormEvent) => {
    e.preventDefault();
    if (featured.length >= 10) {
      showToast("Maksimal 10 karya unggulan yang ditampilkan di homepage.", "error");
      return;
    }
    if (!selectedId) {
      showToast("Pilih proyek atau foto terlebih dahulu.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/featured", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: sourceType === "project" ? selectedId : null,
          photo_id: sourceType === "photo" ? selectedId : null,
          custom_title: customTitle.trim() || null,
          sort_order: featured.length + 1,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menambahkan karya.");

      setSelectedId("");
      setCustomTitle("");
      showToast("Berhasil ditambahkan ke Selected Works.", "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambahkan karya.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= featured.length) return;

    const reordered = [...featured];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setFeatured(reordered);
    try {
      const res = await fetch("/api/admin/featured", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((r) => r.id) }),
      });
      if (!res.ok) throw new Error("Gagal memperbarui urutan.");
      showToast("Urutan karya unggulan diperbarui.", "success");
    } catch {
      showToast("Gagal memperbarui urutan.", "error");
      await loadData();
    }
  };

  const handleRemove = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/featured/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus.");
      showToast("Karya dihapus dari daftar unggulan.", "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus.", "error");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
          Featured Works Management
        </h1>
        <p className="mt-1 text-sm text-[#6C5A4C]">
          Pilih hingga 10 karya unggulan untuk bagian Selected Works di homepage dan atur urutannya.
        </p>
      </div>

      <form
        onSubmit={handleAddFeatured}
        className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1D1510]">
            Tambah ke Selected Works ({featured.length} / 10)
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label className="text-xs font-semibold text-[#5D4B3E]">Sumber Karya</label>
            <select
              value={sourceType}
              onChange={(e) => {
                setSourceType(e.target.value as "project" | "photo");
                setSelectedId("");
              }}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 text-sm"
            >
              <option value="project">Proyek (Detail Page)</option>
              <option value="photo">Foto Tunggal (Lightbox)</option>
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="text-xs font-semibold text-[#5D4B3E]">
              Pilih {sourceType === "project" ? "Proyek Published" : "Foto Published"}
            </label>
            <select
              required
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Pilih Karya --</option>
              {sourceType === "project"
                ? projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.year})
                    </option>
                  ))
                : photos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#5D4B3E]">
              Judul Kustom (Opsional)
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Kosongkan untuk pakai judul asli"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving || featured.length >= 10}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B1C0B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#522710] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            <span>Tambahkan ke Daftar Unggulan</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold">
            Urutan Tampil
          </h2>
          {loading ? (
            <p className="text-sm text-[#7D6B5D]">Memuat daftar...</p>
          ) : featured.length === 0 ? (
            <div className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-8 text-center text-sm text-[#7D6B5D]">
              Belum ada karya unggulan.
            </div>
          ) : (
            featured.map((item, idx) => {
              const title =
                item.custom_title || item.project?.title || item.photo?.title || "Untitled";
              const img =
                item.project?.cover_url ||
                item.photo?.image_url ||
                "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80";

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5D8C7] bg-[#FAF6F0] p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3B1C0B] font-mono text-xs font-bold text-[#F3C89B]">
                      {idx + 1}
                    </span>
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                      <Image src={img} alt={title} fill sizes="64px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1D1510]">{title}</p>
                      <p className="text-[11px] text-[#7D6B5D]">
                        {item.project ? "Proyek" : "Foto Tunggal"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      className="rounded-full border border-[#D8C8B4] bg-white p-1.5 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === featured.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      className="rounded-full border border-[#D8C8B4] bg-white p-1.5 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="rounded-full border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl bg-[#11100F] p-6 text-[#F6F0E6]">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#E5A97C] uppercase">
              <Star className="h-3.5 w-3.5" />
              <span>Preview Selected Works (Homepage)</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {featured.slice(0, 10).map((item, idx) => {
                const title =
                  item.custom_title || item.project?.title || item.photo?.title || "Untitled";
                const img =
                  item.project?.cover_url ||
                  item.photo?.image_url ||
                  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80";

                return (
                  <div
                    key={item.id}
                    className={`relative overflow-hidden rounded-2xl border border-white/10 ${
                      idx === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"
                    }`}
                  >
                    <Image src={img} alt={title} fill sizes="320px" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3">
                      <span className="text-[10px] text-[#E5A97C]">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <p className="truncate font-[family-name:var(--font-serif)] text-base font-semibold text-white">
                        {title}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
