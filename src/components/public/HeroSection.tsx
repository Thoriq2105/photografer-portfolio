"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowDown, ArrowRight, Camera, Film, Compass, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Profile, SectionVisibility, SiteSettings } from "@/types/database";

interface HeroSectionProps {
  profile: Profile;
  settings: SiteSettings;
  visibility: SectionVisibility;
}

export function HeroSection({ profile, settings, visibility }: HeroSectionProps) {
  const { t } = useLanguage();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const heroImage =
    settings.hero_image_url ||
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1600&q=85";

  return (
    <section
      id="hero"
      className="relative min-h-[94vh] overflow-hidden bg-gradient-to-br from-[#341809] via-[#6B3715] to-[#9E5B29] pt-28 pb-14 text-[#FAF6F0] sm:pt-32"
    >
      {/* Full-bleed Hero Image — crisp and bright in the foreground, feathered smoothly on the left for text readability */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={heroImage}
          alt={settings.hero_headline}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[75%_20%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#4A220D]/90 via-[#5E2C12]/45 via-45% to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-between px-4 sm:px-6 lg:px-8">
        {/* Main Hero Editorial Copy */}
        <div className="my-auto max-w-2xl pt-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#2A1409]/55 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.18em] text-[#F3C89B] backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.hero.badge}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            {settings.hero_headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
          >
            <span className="font-semibold text-[#F3C89B]">{profile.photographer_name}</span>
            {" — "}
            {profile.tagline}
          </motion.p>

          {/* Pill CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            {visibility.selected_works && (
              <button
                type="button"
                onClick={() => scrollTo("selected-works")}
                className="group flex items-center gap-3 rounded-full bg-[#FAF6F0] py-2 pl-5 pr-2 text-sm font-semibold text-[#2E1508] shadow-xl transition hover:bg-white"
              >
                <span>{t.hero.exploreBtn}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3B1C0B] text-white transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            )}

            {visibility.photo_archive && (
              <button
                type="button"
                onClick={() => scrollTo("archive")}
                className="group flex items-center gap-2.5 rounded-full border border-white/30 bg-white/10 py-2.5 pl-5 pr-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>{t.hero.archiveBtn}</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#3B1C0B] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            )}
          </motion.div>
        </div>

        {/* Bottom Glassmorphism Feature Cards + Floating Quote Card + Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.42 }}
          className="mt-12 grid grid-cols-1 items-end gap-4 lg:grid-cols-12"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md transition hover:bg-white/15">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Camera className="h-4 w-4 text-[#F3C89B]" />
                <span>{t.hero.card1Title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">{t.hero.card1Sub}</p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md transition hover:bg-white/15">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Film className="h-4 w-4 text-[#F3C89B]" />
                <span>{t.hero.card2Title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">{t.hero.card2Sub}</p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md transition hover:bg-white/15">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Compass className="h-4 w-4 text-[#F3C89B]" />
                <span>{t.hero.card3Title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">{t.hero.card3Sub}</p>
            </div>
          </div>

          <div className="hidden lg:col-span-2 lg:flex lg:justify-center">
            <button
              type="button"
              onClick={() => scrollTo(visibility.selected_works ? "selected-works" : "about")}
              className="flex flex-col items-center gap-2 text-[11px] font-medium tracking-widest text-white/70 uppercase transition hover:text-white"
            >
              <span>{t.hero.scrollLabel}</span>
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </motion.span>
            </button>
          </div>

          <div className="rounded-2xl border border-white/20 bg-[#231107]/65 p-4 backdrop-blur-xl lg:col-span-3">
            <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[#F3C89B]">
              <span>{t.hero.floatingLabel}</span>
              <span>35mm · Digital</span>
            </div>
            <p className="mt-2 font-[family-name:var(--font-serif)] text-base italic leading-snug text-white/90">
              {t.hero.floatingQuote}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
