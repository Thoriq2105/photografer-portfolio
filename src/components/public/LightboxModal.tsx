"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, ChevronLeft, ChevronRight, MapPin, Tag, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export interface LightboxPhotoItem {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  categoryName?: string | null;
  taken_at?: string | null;
  location?: string | null;
}

interface LightboxModalProps {
  items: LightboxPhotoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const { t } = useLanguage();
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {isOpen && current && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#0C0B0A]/95 p-4 text-white backdrop-blur-xl sm:p-6"
          onClick={onClose}
        >
          {/* Top Bar */}
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-xs text-white/70">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-medium text-white">
                {activeIndex + 1} / {items.length}
              </span>
              <span className="hidden sm:inline">{t.lightbox.escHint}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.lightbox.close}
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
            >
              <X className="h-4 w-4" />
              <span>{t.lightbox.close}</span>
            </button>
          </div>

          {/* Center Image Stage */}
          <div
            className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label={t.lightbox.prev}
                className="absolute left-1 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition hover:bg-white hover:text-black sm:left-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id + current.image_url}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="relative h-[58vh] w-full max-w-5xl sm:h-[68vh]"
              >
                <Image
                  src={current.image_url}
                  alt={current.title}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                />
              </motion.div>
            </AnimatePresence>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label={t.lightbox.next}
                className="absolute right-1 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition hover:bg-white hover:text-black sm:right-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Bottom Metadata Bar */}
          <div
            className="mx-auto w-full max-w-4xl rounded-2xl border border-white/15 bg-white/5 px-5 py-4 backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-[family-name:var(--font-serif)] text-2xl font-semibold text-white">
                  {current.title}
                </h3>
                {current.description && (
                  <p className="mt-1 text-sm text-white/75">{current.description}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/75">
                {current.categoryName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C87D4B]/40 bg-[#C87D4B]/15 px-3 py-1 text-[#F3C89B]">
                    <Tag className="h-3 w-3" />
                    {current.categoryName}
                  </span>
                )}
                {current.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1">
                    <MapPin className="h-3 w-3 text-[#E5A97C]" />
                    {current.location}
                  </span>
                )}
                {current.taken_at && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1">
                    <Calendar className="h-3 w-3 text-[#E5A97C]" />
                    {current.taken_at}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
