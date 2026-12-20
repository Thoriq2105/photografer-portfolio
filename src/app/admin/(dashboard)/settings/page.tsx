"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Loader2, UploadCloud } from "lucide-react";
import { uploadImageViaServer } from "@/lib/upload-client";
import { SEED_SETTINGS } from "@/lib/seed-data";
import { useToast } from "@/components/ToastProvider";
import type { SectionVisibility, SiteSettings } from "@/types/database";

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings");
        const data = (await res.json()) as { settings?: SiteSettings | null; error?: string };
        if (!res.ok) throw new Error(data.error || "Gagal memuat pengaturan.");
        if (data.settings) setSettings(data.settings);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal memuat pengaturan.", "error");
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, [showToast]);

  const handleUploadHero = async (file: File | undefined) => {
    if (!file) return;
    setUploadingHero(true);
    try {
      const res = await uploadImageViaServer(file, "settings");
      setSettings((prev) => ({ ...prev, hero_image_url: res.url }));
      showToast("Hero image berhasil diupload. Klik Simpan untuk menerapkan.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal upload hero image.", "error");
    } finally {
      setUploadingHero(false);
    }
  };

  const toggleSection = (key: keyof SectionVisibility) => {
    setSettings((prev) => ({
      ...prev,
      section_visibility: {
        ...prev.section_visibility,
        [key]: !prev.section_visibility[key],
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan pengaturan.");

      showToast("Pengaturan website berhasil disimpan.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan pengaturan.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-[#7D6B5D]">Memuat pengaturan website...</div>;
  }

  const visibilityItems: Array<{ key: keyof SectionVisibility; label: string }> = [
    { key: "selected_works", label: "Selected Works (10 Karya Unggulan)" },
    { key: "film_collection", label: "Interactive 35mm Film Collection" },
    { key: "photo_archive", label: "Photo Archive & Lightbox" },
    { key: "about", label: "About Photographer" },
    { key: "contact", label: "Contact Section" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
          Website Settings
        </h1>
        <p className="mt-1 text-sm text-[#6C5A4C]">
          Atur hero image, headline utama, judul & deskripsi SEO, copyright, dan visibilitas section.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6 sm:p-8"
      >
        <div>
          <label className="text-xs font-semibold text-[#5D4B3E]">Hero Image Unggulan</label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8C8B4] bg-white px-4 py-2 text-xs font-semibold text-[#3B1C0B] hover:bg-[#EFE4D4]">
              {uploadingHero ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5" />
              )}
              <span>{uploadingHero ? "Mengupload..." : "Upload Hero Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleUploadHero(e.target.files?.[0])}
                className="hidden"
              />
            </label>
            <input
              type="url"
              value={settings.hero_image_url ?? ""}
              onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
              placeholder="Atau tempel URL gambar"
              className="flex-1 rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2 text-xs"
            />
          </div>
          {settings.hero_image_url && (
            <div className="relative mt-3 h-48 w-full overflow-hidden rounded-2xl border border-[#DFD1BE]">
              <Image
                src={settings.hero_image_url}
                alt="Hero preview"
                fill
                className="object-cover"
              />
            </div>
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-[#5D4B3E]">Headline Hero</label>
          <input
            type="text"
            required
            value={settings.hero_headline}
            onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Judul Website (SEO Title)</label>
            <input
              type="text"
              required
              value={settings.site_title}
              onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5D4B3E]">Teks Copyright Footer</label>
            <input
              type="text"
              required
              value={settings.copyright_text}
              onChange={(e) => setSettings({ ...settings, copyright_text: e.target.value })}
              className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#5D4B3E]">Deskripsi SEO</label>
          <textarea
            rows={3}
            value={settings.seo_description}
            onChange={(e) => setSettings({ ...settings, seo_description: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="border-t border-[#E5D8C7] pt-5">
          <h2 className="text-sm font-semibold text-[#1D1510]">Visibilitas Section Website Publik</h2>
          <p className="mt-0.5 text-xs text-[#7D6B5D]">
            Aktifkan atau sembunyikan section tertentu dari homepage.
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {visibilityItems.map((item) => {
              const checked = settings.section_visibility?.[item.key] ?? true;
              return (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#DFD1BE] bg-white px-4 py-3 text-xs font-medium"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSection(item.key)}
                    className="h-4 w-4 rounded accent-[#3B1C0B]"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || uploadingHero}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B1C0B] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#522710] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
