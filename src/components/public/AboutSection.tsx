"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight, Camera, Quote } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Photo, Profile, Project } from "@/types/database";

interface AboutSectionProps {
  profile: Profile;
  projects: Project[];
  photos: Photo[];
  totalPublishedPhotos: number;
  totalRolls: number;
}

export function AboutSection({
  profile,
  projects,
  photos,
  totalPublishedPhotos,
  totalRolls,
}: AboutSectionProps) {
  const { t } = useLanguage();

  // Select up to 5 showcase photos for the curved radial arc (matching the reference layout)
  const arcImages = [
    photos[0]?.image_url || projects[0]?.cover_url,
    photos[1]?.image_url || projects[1]?.cover_url,
    photos[2]?.image_url || projects[2]?.cover_url,
    photos[3]?.image_url || projects[3]?.cover_url,
    photos[4]?.image_url || projects[4]?.cover_url,
  ].filter(Boolean) as string[];

  const arcCardAngles = [-14, -7, 0, 7, 14];
  const arcCardOffsets = ["translate-y-7", "translate-y-2", "translate-y-0", "translate-y-2", "translate-y-7"];

  const scrollToContact = () => {
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#FAF6F0] py-20 text-[#1D1510] sm:py-28"
    >
      {/* Signature Radial Tick-Mark Arc + Curved Photo Cards (inspired by visual reference) */}
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {arcImages.length > 0 && (
          <div className="relative mx-auto mb-10 flex max-w-4xl flex-col items-center">
            <div className="relative z-10 flex items-end justify-center gap-2.5 sm:gap-5">
              {arcImages.map((src, idx) => (
                <motion.div
                  key={src + idx}
                  initial={{ opacity: 0, y: 24, rotate: arcCardAngles[idx] ?? 0 }}
                  whileInView={{ opacity: 1, y: 0, rotate: arcCardAngles[idx] ?? 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.06 }}
                  whileHover={{ y: -6, scale: 1.04 }}
                  className={`relative aspect-[3/4] w-16 overflow-hidden rounded-2xl border-2 border-white bg-[#E9DFD1] shadow-lg sm:w-28 md:w-32 ${
                    arcCardOffsets[idx] ?? ""
                  } ${idx === 0 || idx === 4 ? "hidden sm:block" : ""}`}
                >
                  <Image
                    src={src}
                    alt={`Journey frame ${idx + 1}`}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </motion.div>
              ))}
            </div>

            {/* Subtle SVG Radial Tick-Mark Dial Arc */}
            <svg
              viewBox="0 0 800 130"
              aria-hidden="true"
              className="pointer-events-none -mt-6 h-24 w-full max-w-3xl text-[#8A7666]/45 sm:-mt-8 sm:h-32"
            >
              {Array.from({ length: 61 }).map((_, i) => {
                const angle = Math.PI + (i / 60) * Math.PI;
                const rInner = 345;
                const rOuter = i % 5 === 0 ? 365 : 357;
                const cx = 400;
                const cy = 385;
                const x1 = cx + rInner * Math.cos(angle);
                const y1 = cy + rInner * Math.sin(angle);
                const x2 = cx + rOuter * Math.cos(angle);
                const y2 = cy + rOuter * Math.sin(angle);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    strokeWidth={i % 5 === 0 ? 1.8 : 1}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </div>
        )}

        {/* Centered About Header (Editorial Reference Layout) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D9CBB8] bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#5D4331] shadow-xs">
            <Camera className="h-3.5 w-3.5 text-[#8A4B1F]" />
            {t.about.badge}
          </span>

          <h2 className="mt-5 font-[family-name:var(--font-serif)] text-4xl font-semibold leading-[1.12] tracking-tight text-[#1D1510] sm:text-5xl">
            {t.about.heading}
          </h2>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={scrollToContact}
              className="group inline-flex items-center gap-3 rounded-full bg-[#EFE4D4] py-2 pl-5 pr-2 text-xs font-semibold text-[#2E1508] transition hover:bg-[#E4D4BE]"
            >
              <span>{t.about.ctaContact}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3B1C0B] text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </motion.div>

        {/* 4 Editorial Metrics Row */}
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-6 border-y border-[#E5D8C7] py-8 sm:grid-cols-4">
          <div className="text-center">
            <p className="text-3xl font-bold tracking-tight text-[#2B1306] sm:text-4xl">
              {profile.years_experience || "8+"}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6C5A4C]">{t.about.statYears}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold tracking-tight text-[#2B1306] sm:text-4xl">
              {Math.min(projects.length, 10) || 10}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6C5A4C]">{t.about.statWorks}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold tracking-tight text-[#2B1306] sm:text-4xl">
              {totalRolls}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6C5A4C]">{t.about.statRolls}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold tracking-tight text-[#2B1306] sm:text-4xl">
              {totalPublishedPhotos}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6C5A4C]">{t.about.statArchive}</p>
          </div>
        </div>

        {/* Photographer Portrait + Bio + Philosophy */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mt-14 grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-3xl border border-[#DFD1BE] bg-[#EAE0D2] shadow-xl">
              <Image
                src={
                  profile.avatar_url ||
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85"
                }
                alt={profile.photographer_name}
                fill
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A4B1F]">
                {profile.brand_name}
              </p>
              <h3 className="mt-1 font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510] sm:text-4xl">
                {profile.photographer_name}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-[#4C3D32]">{profile.bio}</p>
            </div>

            {profile.philosophy && (
              <div className="rounded-3xl border border-[#E4D7C5] bg-[#F4ECE0] p-6 sm:p-7">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8A4B1F]">
                  <Quote className="h-4 w-4" />
                  <span>{t.about.philosophyLabel}</span>
                </div>
                <p className="mt-3 font-[family-name:var(--font-serif)] text-xl italic leading-relaxed text-[#2E1B0F]">
                  {profile.philosophy}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
