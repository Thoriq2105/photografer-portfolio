"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Aperture, Globe, Menu, X, Lock } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Profile, SectionVisibility } from "@/types/database";

interface NavbarProps {
  profile: Profile;
  visibility: SectionVisibility;
  isConfigured: boolean;
}

export function Navbar({ profile, visibility, isConfigured }: NavbarProps) {
  const { lang, toggleLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");

  const navItems = [
    visibility.selected_works && { id: "selected-works", label: t.nav.selectedWorks },
    visibility.film_collection && { id: "film-collection", label: t.nav.film35mm },
    visibility.photo_archive && { id: "archive", label: t.nav.archive },
    visibility.about && { id: "about", label: t.nav.about },
    visibility.contact && { id: "contact", label: t.nav.contact },
  ].filter(Boolean) as Array<{ id: string; label: string }>;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ["hero", ...navItems.map((n) => n.id)];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navItems.length]);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {!isConfigured && (
        <div className="bg-[#FAF6F0] px-4 py-1.5 text-center text-xs font-medium text-[#3B1C0B] border-b border-[#E6D9C7]">
          <span className="font-semibold">{t.banner.previewTitle}:</span> {t.banner.previewBody}
        </div>
      )}

      <nav
        aria-label="Primary Navigation"
        className={`mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 transition-all duration-300 sm:px-6 lg:px-8 ${
          scrolled
            ? "mt-2 rounded-full border border-white/15 bg-[#2A1409]/85 shadow-2xl backdrop-blur-xl mx-3 sm:mx-6 lg:mx-auto"
            : "bg-transparent"
        }`}
      >
        {/* Left Navigation Links (Desktop) */}
        <div className="hidden items-center gap-1 lg:flex">
          {navItems.slice(0, 3).map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  isActive ? "text-white" : "text-white/75 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white/15"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Center Brand Identity */}
        <button
          type="button"
          onClick={() => scrollToSection("hero")}
          className="flex items-center gap-2.5 text-left text-white transition-opacity hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm">
            <Aperture className="h-4 w-4 text-[#F3C89B]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-serif)] text-lg font-semibold tracking-wide">
              {profile.brand_name}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/65">
              {profile.photographer_name}
            </span>
          </span>
        </button>

        {/* Right Controls (Desktop) */}
        <div className="hidden items-center gap-2 lg:flex">
          {navItems.slice(3).map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  isActive ? "text-white" : "text-white/75 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white/15"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <Globe className="h-3.5 w-3.5 text-[#F3C89B]" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <Link
            href="/admin"
            title={t.nav.admin}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() =>
              scrollToSection(visibility.selected_works ? "selected-works" : "archive")
            }
            className="group flex items-center gap-2 rounded-full bg-[#FAF6F0] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-[#2E1508] shadow-md transition hover:bg-white"
          >
            <span>{t.nav.exploreWorks}</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3B1C0B] text-white transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white"
          >
            <Globe className="h-3.5 w-3.5 text-[#F3C89B]" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Animated Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="mx-3 mt-2 overflow-hidden rounded-3xl border border-white/15 bg-[#241107]/95 p-5 text-white shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {navItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => scrollToSection(item.id)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSection === item.id
                      ? "bg-white/15 text-[#F3C89B]"
                      : "text-white/85 hover:bg-white/10"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 opacity-60" />
                </motion.button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white/85 hover:bg-white/10"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{t.nav.admin} Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={() =>
                  scrollToSection(visibility.selected_works ? "selected-works" : "archive")
                }
                className="rounded-full bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#2E1508]"
              >
                {t.nav.exploreWorks}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
