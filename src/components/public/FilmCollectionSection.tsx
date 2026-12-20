"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Film } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { FilmRoll } from "@/types/database";

interface FilmCollectionSectionProps {
  rolls: FilmRoll[];
}

export function FilmCollectionSection({ rolls }: FilmCollectionSectionProps) {
  const { t } = useLanguage();
  const [selectedRollIndex, setSelectedRollIndex] = useState(0);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const activeRoll = rolls[selectedRollIndex] ?? null;
  const frames = activeRoll?.frames ?? [];
  const activeFrame = frames[activeFrameIndex] ?? null;

  useEffect(() => {
    setActiveFrameIndex(0);
    if (stripRef.current) {
      stripRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [selectedRollIndex]);

  const selectFrame = (idx: number) => {
    if (frames.length === 0) return;
    const bounded = Math.max(0, Math.min(idx, frames.length - 1));
    setActiveFrameIndex(bounded);

    const container = stripRef.current;
    if (container) {
      const target = container.querySelector<HTMLElement>(`[data-frame-idx="${bounded}"]`);
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (frames.length === 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectFrame((activeFrameIndex + 1) % frames.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectFrame((activeFrameIndex - 1 + frames.length) % frames.length);
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    const el = stripRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !stripRef.current) return;
    e.preventDefault();
    const x = e.pageX - stripRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.25;
    if (Math.abs(walk) > 6) {
      dragMovedRef.current = true;
    }
    stripRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  return (
    <section
      id="film-collection"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative bg-[#151311] py-20 text-[#F6F0E6] outline-none sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Roll Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C87D4B]/35 bg-[#C87D4B]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#E5A97C]">
              <Film className="h-3.5 w-3.5" />
              {t.film.badge}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-serif)] text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {t.film.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#B8ABA0]">{t.film.subtitle}</p>
          </div>

          {rolls.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {rolls.map((roll, idx) => (
                <button
                  key={roll.id}
                  type="button"
                  onClick={() => setSelectedRollIndex(idx)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    idx === selectedRollIndex
                      ? "bg-[#FAF6F0] text-[#2B1306] shadow-md"
                      : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {roll.roll_name}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {!activeRoll || frames.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-white/10 bg-[#1B1815] p-12 text-center text-sm text-[#B8ABA0]">
            {t.film.empty}
          </div>
        ) : (
          <div className="mt-10 space-y-8">
            {/* Roll Info + Large Selected Frame Viewer */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#0C0B0A] shadow-2xl">
                  <AnimatePresence mode="wait">
                    {activeFrame && (
                      <motion.div
                        key={activeFrame.id}
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="relative h-full w-full"
                      >
                        <Image
                          src={activeFrame.image_url}
                          alt={activeFrame.caption || `Frame ${activeFrame.frame_number}`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 66vw"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                        <div className="absolute top-4 left-4 rounded-full border border-[#E5A97C]/40 bg-black/60 px-3 py-1 font-mono text-xs text-[#F3C89B] backdrop-blur-md">
                          {t.film.frameLabel.toUpperCase()} {String(activeFrame.frame_number).padStart(2, "0")}A
                        </div>
                        {activeFrame.caption && (
                          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                            <p className="text-sm font-medium text-white/95 sm:text-base">
                              {activeFrame.caption}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Left / Right Overlay Navigation */}
                  <button
                    type="button"
                    aria-label={t.film.prevFrame}
                    onClick={() =>
                      selectFrame((activeFrameIndex - 1 + frames.length) % frames.length)
                    }
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-white/25 bg-black/55 p-2.5 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.film.nextFrame}
                    onClick={() => selectFrame((activeFrameIndex + 1) % frames.length)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-white/25 bg-black/55 p-2.5 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Roll Metadata Card */}
              <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1B1815] p-6 sm:p-8 lg:col-span-4 lg:h-full">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5A97C]">
                    {t.film.rollLabel}
                  </span>
                  <h3 className="mt-2 font-[family-name:var(--font-serif)] text-3xl font-semibold text-white">
                    {activeRoll.roll_name}
                  </h3>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-[#F3C89B]">
                    <span>{t.film.stockLabel}:</span>
                    <span className="font-semibold text-white">{activeRoll.film_stock}</span>
                  </div>
                  {activeRoll.description && (
                    <p className="mt-5 text-sm leading-relaxed text-[#C2B6AA]">
                      {activeRoll.description}
                    </p>
                  )}
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#B8ABA0]">
                    <span>
                      {t.film.frameLabel} {String(activeFrame?.frame_number ?? 1).padStart(2, "0")} /{" "}
                      {String(frames.length).padStart(2, "0")}
                    </span>
                    <span>{t.film.dragHint}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        selectFrame((activeFrameIndex - 1 + frames.length) % frames.length)
                      }
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 py-2.5 text-xs font-medium text-white transition hover:bg-white/15"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>{t.lightbox.prev}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectFrame((activeFrameIndex + 1) % frames.length)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FAF6F0] py-2.5 text-xs font-semibold text-[#2B1306] transition hover:bg-white"
                    >
                      <span>{t.lightbox.next}</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive 35mm Celluloid Film Strip */}
            <div className="relative overflow-hidden rounded-2xl border border-[#3B2A1E] bg-[#0B0A09] shadow-inner">
              {/* Top Film Perforation & Edge Markings */}
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-1 font-mono text-[10px] tracking-widest text-[#C87D4B]/80">
                <span>KODAK / CINE 35MM</span>
                <span>{activeRoll.film_stock.toUpperCase()}</span>
                <span>SAFETY FILM</span>
              </div>
              <div className="film-sprockets h-4 w-full border-b border-white/10 bg-[#070606]" />

              {/* Draggable / Swipeable / Snap Strip */}
              <div
                ref={stripRef}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={stopDragging}
                onMouseLeave={stopDragging}
                className="no-scrollbar flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto px-5 py-5 active:cursor-grabbing select-none"
              >
                {frames.map((frame, idx) => {
                  const isActive = idx === activeFrameIndex;
                  return (
                    <motion.button
                      key={frame.id}
                      type="button"
                      data-frame-idx={idx}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18 }}
                      onClick={() => {
                        if (!dragMovedRef.current) {
                          selectFrame(idx);
                        }
                      }}
                      className={`group relative w-52 shrink-0 snap-center overflow-hidden rounded-lg border-2 text-left transition-all sm:w-64 ${
                        isActive
                          ? "border-[#E5A97C] ring-2 ring-[#E5A97C]/40 shadow-[0_0_24px_rgba(229,169,124,0.22)]"
                          : "border-[#2D241E] opacity-75 hover:border-white/35 hover:opacity-100"
                      }`}
                    >
                      <div className="relative aspect-[3/2] w-full bg-black">
                        <Image
                          src={frame.image_url}
                          alt={frame.caption || `Frame ${frame.frame_number}`}
                          fill
                          draggable={false}
                          sizes="260px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center justify-between bg-[#14110F] px-3 py-1.5 font-mono text-[11px]">
                        <span className={isActive ? "font-bold text-[#F3C89B]" : "text-white/60"}>
                          ▶ {String(frame.frame_number).padStart(2, "0")}A
                        </span>
                        <span className="truncate pl-2 text-[10px] text-white/50">
                          {frame.caption || activeRoll.roll_name}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Bottom Film Perforation */}
              <div className="film-sprockets h-4 w-full border-t border-white/10 bg-[#070606]" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
