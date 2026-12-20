"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Grid, ImageOff, Loader2, MapPin, Search, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Category, Photo } from "@/types/database";
import type { LightboxPhotoItem } from "./LightboxModal";

interface PhotoArchiveSectionProps {
  categories: Category[];
  initialPhotos: Photo[];
  initialTotal: number;
  onOpenLightbox: (items: LightboxPhotoItem[], startIndex: number) => void;
}

const PAGE_SIZE = 9;

export function PhotoArchiveSection({
  categories,
  initialPhotos,
  initialTotal,
  onOpenLightbox,
}: PhotoArchiveSectionProps) {
  const { t } = useLanguage();
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [total, setTotal] = useState<number>(initialTotal);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const didMountRef = useRef(false);

  const fetchPhotos = async (
    categorySlug: string,
    q: string,
    offset: number,
    append: boolean
  ) => {
    try {
      setErrorMsg(null);
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const params = new URLSearchParams({
        category: categorySlug,
        q: q.trim(),
        limit: String(PAGE_SIZE),
        offset: String(offset),
      });

      const res = await fetch(`/api/photos?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to load archive photos");
      }
      const data = (await res.json()) as { photos: Photo[]; total: number };
      setTotal(data.total);
      setPhotos((prev) => (append ? [...prev, ...data.photos] : data.photos));
    } catch {
      setErrorMsg("Gagal memuat arsip foto. Silakan coba lagi.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    const timer = setTimeout(() => {
      fetchPhotos(activeCategory, searchQuery, 0, false);
    }, 280);

    return () => clearTimeout(timer);
  }, [activeCategory, searchQuery]);

  const handleOpenPhoto = (index: number) => {
    const mapped: LightboxPhotoItem[] = photos.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      image_url: p.image_url,
      categoryName: p.category?.name ?? null,
      taken_at: p.taken_at,
      location: p.location,
    }));
    onOpenLightbox(mapped, index);
  };

  const resetFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
  };

  const hasMore = photos.length < total;

  return (
    <section
      id="archive"
      className="relative bg-[#11100F] py-20 text-[#F6F0E6] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C87D4B]/35 bg-[#C87D4B]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#E5A97C]">
              <Grid className="h-3.5 w-3.5" />
              {t.archive.badge}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-serif)] text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {t.archive.title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#B8ABA0]">
            {t.archive.subtitle}
          </p>
        </motion.div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                activeCategory === "all"
                  ? "bg-[#FAF6F0] text-[#2B1306] shadow"
                  : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {t.archive.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  activeCategory === cat.slug
                    ? "bg-[#FAF6F0] text-[#2B1306] shadow"
                    : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/45" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.archive.searchPlaceholder}
              className="w-full rounded-full border border-white/15 bg-[#1A1816] py-2.5 pr-9 pl-10 text-sm text-white placeholder:text-white/40 focus:border-[#E5A97C] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-white/55 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {errorMsg && (
          <div className="mt-8 rounded-2xl border border-rose-500/30 bg-rose-950/50 p-4 text-center text-sm text-rose-100">
            {errorMsg}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/5] animate-pulse rounded-3xl border border-white/10 bg-[#1B1917]"
              />
            ))}
          </div>
        ) : photos.length === 0 ? (
          /* Empty State */
          <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#171513] px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#E5A97C]">
              <ImageOff className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">{t.archive.emptyTitle}</h3>
            <p className="mt-1.5 max-w-sm text-sm text-[#B8ABA0]">{t.archive.emptySub}</p>
            {(activeCategory !== "all" || searchQuery) && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-full bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-[#2B1306] transition hover:bg-white"
              >
                {t.archive.resetFilter}
              </button>
            )}
          </div>
        ) : (
          /* Dynamic Gallery Grid */
          <>
            <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
              {photos.map((photo, index) => {
                const ratioClass =
                  index % 3 === 0
                    ? "aspect-[4/5]"
                    : index % 3 === 1
                      ? "aspect-[4/3]"
                      : "aspect-[3/4]";

                return (
                  <motion.button
                    key={photo.id}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.45 }}
                    onClick={() => handleOpenPhoto(index)}
                    className={`group relative block w-full break-inside-avoid overflow-hidden rounded-3xl border border-white/10 bg-[#1A1816] text-left ${ratioClass}`}
                  >
                    <Image
                      src={photo.image_url}
                      alt={photo.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      {photo.category?.name && (
                        <span className="inline-block rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#F3C89B] uppercase backdrop-blur-md">
                          {photo.category.name}
                        </span>
                      )}
                      <h3 className="mt-2 font-[family-name:var(--font-serif)] text-xl font-semibold text-white">
                        {photo.title}
                      </h3>
                      {photo.location && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-white/70">
                          <MapPin className="h-3 w-3 text-[#E5A97C]" />
                          <span>{photo.location}</span>
                        </p>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Count & Load More */}
            <div className="mt-12 flex flex-col items-center gap-4">
              <p className="text-xs text-[#B8ABA0]">
                {t.archive.showingCount} <span className="font-semibold text-white">{photos.length}</span>{" "}
                {t.archive.of} <span className="font-semibold text-white">{total}</span>{" "}
                {t.archive.frames}
              </p>

              {hasMore && (
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => fetchPhotos(activeCategory, searchQuery, photos.length, true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white transition hover:bg-[#FAF6F0] hover:text-[#2B1306] disabled:opacity-50"
                >
                  {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{loadingMore ? t.archive.loadingMore : t.archive.loadMore}</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
