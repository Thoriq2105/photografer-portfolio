"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Loader2, UploadCloud } from "lucide-react";
import { uploadImageViaServer } from "@/lib/upload-client";
import { SEED_PROFILE } from "@/lib/seed-data";
import { useToast } from "@/components/ToastProvider";
import type { Profile } from "@/types/database";

export default function AdminProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Profile>(SEED_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch("/api/admin/profile");
        const data = (await res.json()) as { profile?: Profile | null; error?: string };
        if (!res.ok) throw new Error(data.error || "Gagal memuat profil.");
        if (data.profile) setProfile(data.profile);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal memuat profil.", "error");
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [showToast]);

  const handleUploadAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const res = await uploadImageViaServer(file, "profile");
      setProfile((prev) => ({ ...prev, avatar_url: res.url }));
      showToast("Foto profil berhasil diupload. Klik Simpan untuk menerapkan.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal upload foto profil.", "error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan profil.");

      showToast("Profil fotografer berhasil disimpan.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan profil.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-[#7D6B5D]">Memuat profil...</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
          Profile & Contact Management
        </h1>
        <p className="mt-1 text-sm text-[#6C5A4C]">
          Kelola identitas brand, profil fotografer, filosofi, dan tautan kontak publik.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6 sm:p-8"
      >
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-[#D8C8B4] bg-[#EAE0D2]">
            {profile.avatar_url && (
              <Image
                src={profile.avatar_url}
                alt={profile.photographer_name}
                fill
                sizes="96px"
                className="object-cover"
              />
            )}
          </div>
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8C8B4] bg-white px-4 py-2 text-xs font-semibold text-[#3B1C0B] hover:bg-[#EFE4D4]">
              {uploadingAvatar ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5" />
              )}
              <span>{uploadingAvatar ? "Mengupload..." : "Ganti Foto Profil"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleUploadAvatar(e.target.files?.[0])}
                className="hidden"
              />
            </label>
            <p className="mt-2 text-xs text-[#7D6B5D]">
              Disarankan rasio portrait/persegi, format JPG/PNG/WEBP maksimal 10 MB.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Nama Fotografer</label>
            <input
              type="text"
              required
              value={profile.photographer_name}
              onChange={(e) =>
                setProfile({ ...profile, photographer_name: e.target.value })
              }
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Nama Brand</label>
            <input
              type="text"
              required
              value={profile.brand_name}
              onChange={(e) => setProfile({ ...profile, brand_name: e.target.value })}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Pengalaman (Tahun)</label>
            <input
              type="text"
              value={profile.years_experience}
              onChange={(e) => setProfile({ ...profile, years_experience: e.target.value })}
              placeholder="8+"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#5D4B3E]">Tagline</label>
          <input
            type="text"
            value={profile.tagline}
            onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-[#5D4B3E]">
            Biografi & Cerita Perjalanan
          </label>
          <textarea
            rows={4}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-[#5D4B3E]">
            Filosofi / Pendekatan Fotografi
          </label>
          <textarea
            rows={3}
            value={profile.philosophy}
            onChange={(e) => setProfile({ ...profile, philosophy: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[#E5D8C7] pt-5 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">WhatsApp (cth: 62812...)</label>
            <input
              type="text"
              value={profile.whatsapp ?? ""}
              onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
              placeholder="6281234567890"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Username Instagram</label>
            <input
              type="text"
              value={profile.instagram ?? ""}
              onChange={(e) => setProfile({ ...profile, instagram: e.target.value })}
              placeholder="atelierlens.id"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Email</label>
            <input
              type="email"
              value={profile.email ?? ""}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="hello@atelierlens.studio"
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || uploadingAvatar}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B1C0B] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#522710] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            <span>{saving ? "Menyimpan..." : "Simpan Profil"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
