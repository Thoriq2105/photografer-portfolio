"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Layers } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { FeaturedWork } from "@/types/database";

interface SelectedWorksSectionProps {
  items: FeaturedWork[];
  onOpenPhotoLightbox?: (imageUrl: string, title: string, category?: string, location?: string | null) => void;
}

export function SelectedWorksSection({ items, onOpenPhotoLightbox }: SelectedWorksSectionProps) {
  const { t } = useLanguage();
  const works = items.slice(0, 10);

  return (
    <section
      id="selected-works"
      className="relative bg-[#11100F] py-20 text-[#F6F0E6] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C87D4B]/35 bg-[#C87D4B]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#E5A97C]">
              <Layers className="h-3.5 w-3.5" />
              {t.selectedWorks.badge}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-serif)] text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {t.selectedWorks.title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#B8ABA0]">
            {t.selectedWorks.subtitle}
          </p>
        </motion.div>

        {works.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-white/10 bg-[#1A1816] p-12 text-center text-sm text-[#B8ABA0]">
            {t.selectedWorks.empty}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
            {works.map((work, index) => {
              const title =
                work.custom_title ||
                work.project?.title ||
                work.photo?.title ||
                "Untitled";
              const imageUrl =
                work.project?.cover_url ||
                work.photo?.image_url ||
                "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85";
              const categoryName =
                work.project?.category?.name ||
                work.photo?.category?.name ||
                "Portfolio";
              const year =
                work.project?.year ||
                (work.photo?.taken_at ? new Date(work.photo.taken_at).getFullYear() : 2026);
              const projectSlug = work.project?.slug;

              // Editorial varied span pattern for 10 items
              const spanClass =
                index === 0 || index === 5
                  ? "lg:col-span-7 aspect-[16/10]"
                  : index === 1 || index === 4
                    ? "lg:col-span-5 aspect-[4/3]"
                    : index >= 6
                      ? "lg:col-span-3 aspect-[4/5]"
                      : "lg:col-span-4 aspect-[4/5]";

              const cardInner = (
                <motion.article
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.35) }}
                  className="group relative h-full w-full overflow-hidden rounded-3xl border border-white/10 bg-[#1A1816]"
                >
                  <Image
                    src={imageUrl}
                    alt={title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 45vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/90" />

                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                    <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                      {String(index + 1).padStart(2, "0")} · {categoryName}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white opacity-80 backdrop-blur-md transition-all group-hover:scale-105 group-hover:bg-[#FAF6F0] group-hover:text-[#1D1510] group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium tracking-wider text-[#E5A97C]">
                          {year}
                        </p>
                        <h3 className="mt-1 font-[family-name:var(--font-serif)] text-2xl font-semibold text-white sm:text-3xl">
                          {title}
                        </h3>
                      </div>
                      <span className="hidden text-xs font-medium text-white/75 underline-offset-4 group-hover:underline sm:inline">
                        {t.selectedWorks.viewProject}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );

              return (
                <div key={work.id} className={`relative ${spanClass}`}>
                  {projectSlug ? (
                    <Link href={`/projects/${projectSlug}`} className="block h-full w-full">
                      {cardInner}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenPhotoLightbox?.(imageUrl, title, categoryName, work.photo?.location)
                      }
                      className="block h-full w-full text-left"
                    >
                      {cardInner}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
