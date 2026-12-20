"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Aperture,
  ExternalLink,
  Film,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Star,
  Tags,
  UserCircle,
  X,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";

interface AdminShellProps {
  userEmail: string;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/photos", label: "Foto & Upload", icon: ImageIcon },
  { href: "/admin/categories", label: "Kategori", icon: Tags },
  { href: "/admin/projects", label: "Proyek", icon: FolderKanban },
  { href: "/admin/films", label: "Koleksi Film 35mm", icon: Film },
  { href: "/admin/featured", label: "Karya Unggulan", icon: Star },
  { href: "/admin/profile", label: "Profil Fotografer", icon: UserCircle },
  { href: "/admin/settings", label: "Pengaturan Web", icon: Settings },
];

export function AdminShell({ userEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      showToast("Anda telah keluar dari dashboard.", "info");
      router.push("/admin/login");
      router.refresh();
    } catch {
      showToast("Gagal logout. Coba lagi.", "error");
    } finally {
      setLoggingOut(false);
    }
  };

  const renderLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1">
      {NAV_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-[#3B1C0B] text-white shadow-sm"
                : "text-[#4C3D32] hover:bg-[#EFE4D4] hover:text-[#1D1510]"
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? "text-[#F3C89B]" : "text-[#8A4B1F]"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F7F1E8] text-[#1D1510]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#E5D8C7] bg-[#FAF6F0]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#3B1C0B] text-[#F3C89B]">
            <Aperture className="h-4 w-4" />
          </span>
          <span className="font-[family-name:var(--font-serif)] text-lg font-semibold">
            Studio Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="rounded-full border border-[#D8C8B4] bg-white p-2 text-[#3B1C0B]"
            title="Lihat Website"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="rounded-full border border-[#D8C8B4] bg-white p-2 text-[#3B1C0B]"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col justify-between bg-[#FAF6F0] p-5 shadow-2xl"
            >
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#3B1C0B] text-[#F3C89B]">
                      <Aperture className="h-4 w-4" />
                    </span>
                    <span className="font-[family-name:var(--font-serif)] text-lg font-semibold">
                      Studio Admin
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full p-1.5 hover:bg-black/5"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {renderLinks(() => setDrawerOpen(false))}
              </div>

              <div className="border-t border-[#E5D8C7] pt-4">
                <p className="truncate text-xs text-[#6C5A4C]">{userEmail}</p>
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{loggingOut ? "Keluar..." : "Logout"}</span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col justify-between border-r border-[#E5D8C7] bg-[#FAF6F0] p-5 lg:flex">
          <div>
            <div className="flex items-center gap-3 px-2 pb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3B1C0B] text-[#F3C89B]">
                <Aperture className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A4B1F]">
                  Portfolio CMS
                </p>
                <p className="font-[family-name:var(--font-serif)] text-lg font-semibold leading-tight">
                  Atelier Studio
                </p>
              </div>
            </div>
            {renderLinks()}
          </div>

          <div className="space-y-3 border-t border-[#E5D8C7] pt-4">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-2xl border border-[#DFD1BE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#3B1C0B] transition hover:bg-[#F4ECE0]"
            >
              <span>Lihat Website Publik</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <div className="px-1">
              <p className="truncate text-[11px] font-medium text-[#6C5A4C]">{userEmail}</p>
            </div>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{loggingOut ? "Keluar..." : "Logout"}</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
