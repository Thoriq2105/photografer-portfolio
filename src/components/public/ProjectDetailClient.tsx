"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Calendar, Globe, MapPin, Tag } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Profile, Project, SiteSettings } from "@/types/database";
import { LightboxModal, type LightboxPhotoItem } from "./LightboxModal";

interface ProjectDetailClientProps {
  project: Project;
  prevProject: Pick<Project, "title" | "slug"> | null;
  nextProject: Pick<Project, "title" | "slug"> | null;
  profile: Profile;
  settings: SiteSettings;
}

export function ProjectDetailClient({
  project,
  prevProject,
  nextProject,
  profile,
  settings,
}: ProjectDetailClientProps) {
  const { lang, toggleLang, t } = useLanguage();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const gallery = Array.isArray(project.gallery_urls) ? project.gallery_urls : [];

  const lightboxItems: LightboxPhotoItem[] = [
    {
      id: `${project.id}-cover`,
      title: project.title,
      description: project.description,
      image_url: project.cover_url,
      categoryName: project.category?.name ?? null,
      taken_at: String(project.year),
      location: project.location,
    },
    ...gallery.map((item, idx) => ({
      id: `${project.id}-${idx}`,
      title: item.caption || `${project.title} · #${idx + 1}`,
      description: project.description,
      image_url: item.url,
      categoryName: project.category?.name ?? null,
      taken_at: String(project.year),
      location: project.location,
    })),
  ];

  return (
    <div className="min-h-screen bg-[#11100F] text-[#F6F0E6]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#11100F]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.projectDetail.backHome}</span>
          </Link>

          <span className="hidden font-[family-name:var(--font-serif)] text-lg font-semibold text-white sm:inline">
            {profile.brand_name}
          </span>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <Globe className="h-3.5 w-3.5 text-[#E5A97C]" />
            <span>{lang.toUpperCase()}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Project Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {project.category?.name && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C87D4B]/40 bg-[#C87D4B]/15 px-3 py-1 font-medium text-[#F3C89B]">
                <Tag className="h-3 w-3" />
                {project.category.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/80">
              <Calendar className="h-3 w-3 text-[#E5A97C]" />
              {t.projectDetail.year}: {project.year}
            </span>
            {project.location && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/80">
                <MapPin className="h-3 w-3 text-[#E5A97C]" />
                {project.location}
              </span>
            )}
          </div>

          <h1 className="mt-5 font-[family-name:var(--font-serif)] text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            {project.title}
          </h1>

          <p className="mt-5 text-base leading-relaxed text-[#C4B8AC] sm:text-lg">
            {project.description}
          </p>
        </motion.div>

        {/* Cover Image */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          onClick={() => setLightboxIndex(0)}
          className="group relative mt-10 block aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#1B1917]"
        >
          <Image
            src={project.cover_url}
            alt={project.title}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1100px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </motion.button>

        {/* Gallery Frames */}
        <section className="mt-16">
          <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold text-white sm:text-3xl">
            {t.projectDetail.galleryTitle}
          </h2>

          {gallery.length === 0 ? (
            <p className="mt-4 text-sm text-[#B8ABA0]">{t.projectDetail.noGallery}</p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {gallery.map((item, idx) => (
                <motion.button
                  key={`${item.url}-${idx}`}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  onClick={() => setLightboxIndex(idx + 1)}
                  className="group overflow-hidden rounded-3xl border border-white/10 bg-[#1A1816] text-left"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src={item.url}
                      alt={item.caption || `${project.title} ${idx + 1}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  {item.caption && (
                    <div className="border-t border-white/10 px-5 py-3.5 text-sm text-white/80">
                      {item.caption}
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </section>

        {/* Previous / Next Project Navigation */}
        <nav
          aria-label="Project Navigation"
          className="mt-20 grid grid-cols-1 gap-4 border-t border-white/10 pt-10 sm:grid-cols-2"
        >
          {prevProject ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="group flex items-center gap-4 rounded-3xl border border-white/10 bg-[#1A1816] p-6 transition hover:border-[#C87D4B]/50 hover:bg-[#221F1C]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition group-hover:-translate-x-0.5">
                <ArrowLeft className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#E5A97C]">
                  {t.projectDetail.prevProject}
                </p>
                <p className="mt-1 font-[family-name:var(--font-serif)] text-xl font-semibold text-white">
                  {prevProject.title}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#1A1816] p-6 text-right transition hover:border-[#C87D4B]/50 hover:bg-[#221F1C]"
            >
              <div className="flex-1">
                <p className="text-[11px] uppercase tracking-widest text-[#E5A97C]">
                  {t.projectDetail.nextProject}
                </p>
                <p className="mt-1 font-[family-name:var(--font-serif)] text-xl font-semibold text-white">
                  {nextProject.title}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          )}
        </nav>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-[#9C9084]">
        {settings.copyright_text}
      </footer>

      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
