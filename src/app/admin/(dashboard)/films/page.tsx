"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Check,
  Edit3,
  Film,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { uploadImageViaServer } from "@/lib/upload-client";
import { useToast } from "@/components/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import type { FilmFrame, FilmRoll, Photo, PublishStatus } from "@/types/database";

export default function AdminFilmsPage() {
  const { showToast } = useToast();
  const [rolls, setRolls] = useState<FilmRoll[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingRollId, setEditingRollId] = useState<string | null>(null);
  const [rollName, setRollName] = useState("");
  const [filmStock, setFilmStock] = useState("");
  const [rollDesc, setRollDesc] = useState("");
  const [rollStatus, setRollStatus] = useState<PublishStatus>("published");
  const [rollOrder, setRollOrder] = useState(1);
  const [savingRoll, setSavingRoll] = useState(false);

  const [activeRollId, setActiveRollId] = useState<string | null>(null);
  const [newFrameNumber, setNewFrameNumber] = useState(1);
  const [newFrameCaption, setNewFrameCaption] = useState("");
  const [newFramePhotoId, setNewFramePhotoId] = useState("");
  const [uploadingFrame, setUploadingFrame] = useState(false);

  const [deleteRollTarget, setDeleteRollTarget] = useState<FilmRoll | null>(null);
  const [deleteFrameTarget, setDeleteFrameTarget] = useState<FilmFrame | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/films");
      const data = (await res.json()) as {
        rolls?: FilmRoll[];
        photos?: Photo[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Gagal memuat koleksi film.");

      const combined = data.rolls ?? [];
      setRolls(combined);
      setPhotos(data.photos ?? []);

      if (combined.length > 0 && !activeRollId) {
        setActiveRollId(combined[0].id);
      }
      if (!editingRollId) {
        setRollOrder(combined.length + 1);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat koleksi film.", "error");
    } finally {
      setLoading(false);
    }
  }, [activeRollId, editingRollId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeRoll = rolls.find((r) => r.id === activeRollId) ?? null;

  useEffect(() => {
    if (activeRoll) {
      const maxFrame =
        activeRoll.frames?.reduce((m, f) => Math.max(m, f.frame_number), 0) ?? 0;
      setNewFrameNumber(maxFrame + 1);
    }
  }, [activeRoll]);

  const resetRollForm = () => {
    setEditingRollId(null);
    setRollName("");
    setFilmStock("");
    setRollDesc("");
    setRollStatus("published");
    setRollOrder(rolls.length + 1);
  };

  const handleSaveRoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollName.trim() || !filmStock.trim()) {
      showToast("Nama roll dan jenis film wajib diisi.", "error");
      return;
    }

    setSavingRoll(true);
    try {
      const url = editingRollId ? `/api/admin/films/${editingRollId}` : "/api/admin/films";
      const res = await fetch(url, {
        method: editingRollId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roll_name: rollName.trim(),
          film_stock: filmStock.trim(),
          description: rollDesc.trim(),
          status: rollStatus,
          sort_order: Number(rollOrder) || 0,
        }),
      });
      const data = (await res.json()) as { roll?: FilmRoll; error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan roll film.");

      if (!editingRollId && data.roll?.id) {
        setActiveRollId(data.roll.id);
      }

      showToast(
        editingRollId ? "Roll film berhasil diperbarui." : "Roll film baru berhasil dibuat.",
        "success"
      );
      resetRollForm();
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan roll film.", "error");
    } finally {
      setSavingRoll(false);
    }
  };

  const handleAddFrameByUpload = async (file: File | undefined) => {
    if (!file || !activeRoll) return;
    setUploadingFrame(true);
    try {
      const uploaded = await uploadImageViaServer(file, "films");
      const res = await fetch("/api/admin/film-frames", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roll_id: activeRoll.id,
          frame_number: Number(newFrameNumber) || 1,
          image_url: uploaded.url,
          storage_path: uploaded.path,
          caption: newFrameCaption.trim(),
          sort_order: Number(newFrameNumber) || 1,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menambah frame.");

      setNewFrameCaption("");
      showToast("Frame film berhasil ditambahkan.", "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambah frame.", "error");
    } finally {
      setUploadingFrame(false);
    }
  };

  const handleAddFrameFromPhoto = async () => {
    if (!activeRoll || !newFramePhotoId) return;
    const chosen = photos.find((p) => p.id === newFramePhotoId);
    if (!chosen) return;

    setUploadingFrame(true);
    try {
      const res = await fetch("/api/admin/film-frames", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roll_id: activeRoll.id,
          photo_id: chosen.id,
          frame_number: Number(newFrameNumber) || 1,
          image_url: chosen.image_url,
          caption: newFrameCaption.trim() || chosen.title,
          sort_order: Number(newFrameNumber) || 1,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menambah frame.");

      setNewFramePhotoId("");
      setNewFrameCaption("");
      showToast("Foto berhasil dimasukkan ke roll film.", "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambah frame.", "error");
    } finally {
      setUploadingFrame(false);
    }
  };

  const handleUpdateFrame = async (frame: FilmFrame) => {
    try {
      const res = await fetch(`/api/admin/film-frames/${frame.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frame_number: Number(frame.frame_number) || 1,
          sort_order: Number(frame.sort_order) || 1,
          caption: frame.caption,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui frame.");

      showToast(`Frame #${frame.frame_number} diperbarui.`, "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui frame.", "error");
    }
  };

  const handleReplaceFrameImage = async (frame: FilmFrame, file: File | undefined) => {
    if (!file) return;
    try {
      const uploaded = await uploadImageViaServer(file, "films");
      const res = await fetch(`/api/admin/film-frames/${frame.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: uploaded.url,
          storage_path: uploaded.path,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal mengganti gambar frame.");

      showToast(`Gambar Frame #${frame.frame_number} diganti.`, "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal mengganti gambar frame.", "error");
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      if (deleteRollTarget) {
        const res = await fetch(`/api/admin/films/${deleteRollTarget.id}`, {
          method: "DELETE",
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Gagal menghapus roll.");
        if (activeRollId === deleteRollTarget.id) setActiveRollId(null);
        setDeleteRollTarget(null);
        showToast("Roll film berhasil dihapus.", "success");
      } else if (deleteFrameTarget) {
        const res = await fetch(`/api/admin/film-frames/${deleteFrameTarget.id}`, {
          method: "DELETE",
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Gagal menghapus frame.");
        setDeleteFrameTarget(null);
        showToast("Frame berhasil dihapus.", "success");
      }
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
          35mm Film Collection Management
        </h1>
        <p className="mt-1 text-sm text-[#6C5A4C]">
          Buat roll film analog, atur jenis film, dan susun urutan frame untuk strip interaktif.
        </p>
      </div>

      <form
        onSubmit={handleSaveRoll}
        className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1D1510]">
            {editingRollId ? "Edit Roll Film" : "Buat Roll Film Baru"}
          </h2>
          {editingRollId && (
            <button
              type="button"
              onClick={resetRollForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6C5A4C]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Batal Edit</span>
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#5D4B3E]">Nama Roll</label>
            <input
              type="text"
              required
              value={rollName}
              onChange={(e) => setRollName(e.target.value)}
              placeholder="Mis. Roll 043 — Solo Afternoon"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#5D4B3E]">Jenis Film</label>
            <input
              type="text"
              required
              value={filmStock}
              onChange={(e) => setFilmStock(e.target.value)}
              placeholder="Mis. Kodak Portra 400 · 35mm"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#5D4B3E]">Status</label>
            <select
              value={rollStatus}
              onChange={(e) => setRollStatus(e.target.value as PublishStatus)}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#5D4B3E]">Urutan</label>
            <input
              type="number"
              value={rollOrder}
              onChange={(e) => setRollOrder(Number.parseInt(e.target.value || "0", 10))}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3">
          <label className="text-xs font-semibold text-[#5D4B3E]">Deskripsi Singkat</label>
          <input
            type="text"
            value={rollDesc}
            onChange={(e) => setRollDesc(e.target.value)}
            placeholder="Cerita kamera, lensa, atau lokasi pengambilan roll ini"
            className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm focus:border-[#8A4B1F] focus:outline-none"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={savingRoll}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B1C0B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#522710] disabled:opacity-50"
          >
            {savingRoll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{editingRollId ? "Simpan Roll" : "Buat Roll Film"}</span>
          </button>
        </div>
      </form>

      {loading ? (
        <div className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-8 text-center text-sm text-[#7D6B5D]">
          Memuat koleksi film...
        </div>
      ) : rolls.length === 0 ? (
        <div className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-10 text-center text-sm text-[#7D6B5D]">
          Belum ada roll film 35mm. Buat roll film pertama Anda di atas.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {rolls.map((roll) => {
              const selected = roll.id === activeRollId;
              return (
                <div
                  key={roll.id}
                  onClick={() => setActiveRollId(roll.id)}
                  className={`cursor-pointer rounded-3xl border p-4 transition ${
                    selected
                      ? "border-[#3B1C0B] bg-white shadow-md"
                      : "border-[#E5D8C7] bg-[#FAF6F0] hover:bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          roll.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {roll.status}
                      </span>
                      <h3 className="mt-1.5 font-semibold text-[#1D1510]">{roll.roll_name}</h3>
                      <p className="text-xs text-[#8A4B1F]">{roll.film_stock}</p>
                      <p className="mt-1 text-xs text-[#7D6B5D]">
                        {roll.frames?.length ?? 0} frame
                      </p>
                    </div>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRollId(roll.id);
                          setRollName(roll.roll_name);
                          setFilmStock(roll.film_stock);
                          setRollDesc(roll.description);
                          setRollStatus(roll.status);
                          setRollOrder(roll.sort_order);
                        }}
                        className="rounded-full p-1.5 text-[#3B1C0B] hover:bg-[#EFE4D4]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteRollTarget(roll)}
                        className="rounded-full p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6 lg:col-span-8">
            {activeRoll && (
              <>
                <div className="flex items-center justify-between border-b border-[#E5D8C7] pb-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8A4B1F]">
                      <Film className="h-3.5 w-3.5" />
                      <span>{activeRoll.film_stock}</span>
                    </p>
                    <h2 className="mt-0.5 font-[family-name:var(--font-serif)] text-2xl font-semibold">
                      Frame di {activeRoll.roll_name}
                    </h2>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-[#DFD1BE] bg-white p-4 space-y-3">
                  <p className="text-xs font-semibold text-[#3B1C0B]">Tambah Frame Baru</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-medium text-[#6C5A4C]">No. Frame</label>
                      <input
                        type="number"
                        min={1}
                        value={newFrameNumber}
                        onChange={(e) =>
                          setNewFrameNumber(Number.parseInt(e.target.value || "1", 10))
                        }
                        className="mt-1 w-full rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="text-[11px] font-medium text-[#6C5A4C]">Keterangan Frame</label>
                      <input
                        type="text"
                        value={newFrameCaption}
                        onChange={(e) => setNewFrameCaption(e.target.value)}
                        placeholder="Catatan singkat frame"
                        className="mt-1 w-full rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="text-[11px] font-medium text-[#6C5A4C]">
                        Pilih dari Arsip Foto (Opsional)
                      </label>
                      <div className="mt-1 flex gap-2">
                        <select
                          value={newFramePhotoId}
                          onChange={(e) => setNewFramePhotoId(e.target.value)}
                          className="flex-1 rounded-xl border border-[#D8C8B4] px-2.5 py-2 text-xs"
                        >
                          <option value="">-- Pilih Foto --</option>
                          {photos.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={!newFramePhotoId || uploadingFrame}
                          onClick={handleAddFrameFromPhoto}
                          className="rounded-xl bg-[#3B1C0B] px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
                        >
                          Pakai
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8C8B4] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#3B1C0B] hover:bg-[#EFE4D4]">
                      {uploadingFrame ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UploadCloud className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {uploadingFrame
                          ? "Mengupload..."
                          : "Atau Upload File Gambar Langsung"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          handleAddFrameByUpload(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {(activeRoll.frames ?? []).length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#7D6B5D]">
                      Roll ini belum memiliki frame.
                    </p>
                  ) : (
                    (activeRoll.frames ?? []).map((frame) => (
                      <div
                        key={frame.id}
                        className="flex flex-col gap-3 rounded-2xl border border-[#DFD1BE] bg-white p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-xl bg-black sm:w-32">
                          <Image
                            src={frame.image_url}
                            alt={`Frame ${frame.frame_number}`}
                            fill
                            sizes="130px"
                            className="object-cover"
                          />
                        </div>

                        <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-12">
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-semibold text-[#7D6B5D]">Frame #</label>
                            <input
                              type="number"
                              value={frame.frame_number}
                              onChange={(e) => {
                                const val = Number.parseInt(e.target.value || "1", 10);
                                setRolls((prev) =>
                                  prev.map((r) =>
                                    r.id === activeRoll.id
                                      ? {
                                          ...r,
                                          frames: (r.frames ?? []).map((f) =>
                                            f.id === frame.id
                                              ? { ...f, frame_number: val, sort_order: val }
                                              : f
                                          ),
                                        }
                                      : r
                                  )
                                );
                              }}
                              className="w-full rounded-xl border border-[#DFD1BE] px-2.5 py-1.5 font-mono text-xs"
                            />
                          </div>

                          <div className="sm:col-span-10">
                            <label className="text-[10px] font-semibold text-[#7D6B5D]">Caption</label>
                            <input
                              type="text"
                              value={frame.caption}
                              onChange={(e) => {
                                const val = e.target.value;
                                setRolls((prev) =>
                                  prev.map((r) =>
                                    r.id === activeRoll.id
                                      ? {
                                          ...r,
                                          frames: (r.frames ?? []).map((f) =>
                                            f.id === frame.id ? { ...f, caption: val } : f
                                          ),
                                        }
                                      : r
                                  )
                                );
                              }}
                              className="w-full rounded-xl border border-[#DFD1BE] px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <label
                            title="Ganti gambar frame"
                            className="cursor-pointer rounded-full border border-[#D8C8B4] p-2 text-[#3B1C0B] hover:bg-[#EFE4D4]"
                          >
                            <UploadCloud className="h-3.5 w-3.5" />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                handleReplaceFrameImage(frame, e.target.files?.[0]);
                                e.target.value = "";
                              }}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleUpdateFrame(frame)}
                            title="Simpan frame"
                            className="rounded-full bg-[#3B1C0B] p-2 text-white hover:bg-[#522710]"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteFrameTarget(frame)}
                            title="Hapus frame"
                            className="rounded-full border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteRollTarget || deleteFrameTarget)}
        title={deleteRollTarget ? "Hapus Roll Film?" : "Hapus Frame?"}
        description={
          deleteRollTarget
            ? `Roll "${deleteRollTarget.roll_name}" beserta seluruh frame di dalamnya akan dihapus.`
            : `Frame #${deleteFrameTarget?.frame_number ?? ""} akan dihapus dari roll ini.`
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteRollTarget(null);
          setDeleteFrameTarget(null);
        }}
      />
    </div>
  );
}
