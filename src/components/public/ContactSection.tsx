"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Instagram, Mail, MessageCircle, Send } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Profile, SiteSettings } from "@/types/database";

interface ContactSectionProps {
  profile: Profile;
  settings: SiteSettings;
}

export function ContactSection({ profile, settings }: ContactSectionProps) {
  const { t } = useLanguage();

  const whatsappDigits = (profile.whatsapp || "").replace(/[^0-9]/g, "");
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "#contact";
  const igHandle = (profile.instagram || "").replace(/^@/, "");
  const instagramUrl = igHandle ? `https://instagram.com/${igHandle}` : "#contact";
  const emailUrl = profile.email ? `mailto:${profile.email}` : "#contact";

  return (
    <>
      <section
        id="contact"
        className="relative bg-[#F4ECE0] py-20 text-[#1D1510] sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#341809] via-[#5B2E13] to-[#8A4B1F] p-8 text-[#FAF6F0] shadow-2xl sm:p-12 lg:p-16"
          >
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#F3C89B]">
                  <Send className="h-3.5 w-3.5" />
                  {t.contact.badge}
                </span>
                <h2 className="mt-5 font-[family-name:var(--font-serif)] text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  {t.contact.title}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                  {t.contact.subtitle}
                </p>

                <div className="mt-8">
                  <a
                    href={whatsappDigits ? whatsappUrl : emailUrl}
                    target={whatsappDigits ? "_blank" : undefined}
                    rel={whatsappDigits ? "noopener noreferrer" : undefined}
                    className="group inline-flex items-center gap-3 rounded-full bg-[#FAF6F0] py-2.5 pl-6 pr-2.5 text-sm font-semibold text-[#2E1508] shadow-xl transition hover:bg-white"
                  >
                    <span>{t.contact.primaryBtn}</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3B1C0B] text-white transition-transform group-hover:translate-x-0.5">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                </div>
              </div>

              <div className="space-y-3.5 lg:col-span-6">
                {/* WhatsApp */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition hover:bg-white/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6F0]/15 text-[#F3C89B]">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t.contact.whatsappLabel}</p>
                      <p className="text-xs text-white/75">
                        {profile.whatsapp ? `+${whatsappDigits}` : t.contact.whatsappSub}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </a>

                {/* Instagram */}
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition hover:bg-white/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6F0]/15 text-[#F3C89B]">
                      <Instagram className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t.contact.instagramLabel}</p>
                      <p className="text-xs text-white/75">
                        {igHandle ? `@${igHandle}` : t.contact.instagramSub}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </a>

                {/* Email */}
                <a
                  href={emailUrl}
                  className="group flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition hover:bg-white/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6F0]/15 text-[#F3C89B]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t.contact.emailLabel}</p>
                      <p className="text-xs text-white/75">
                        {profile.email || t.contact.emailSub}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-[#E5D8C7] bg-[#FAF6F0] py-8 text-center text-xs text-[#6C5A4C]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-[family-name:var(--font-serif)] text-sm font-semibold text-[#1D1510]">
            {profile.brand_name} — {profile.photographer_name}
          </span>
          <span>{settings.copyright_text}</span>
        </div>
      </footer>
    </>
  );
}
