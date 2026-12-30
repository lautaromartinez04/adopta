"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Role } from "@prisma/client";
import {
  IconHomeHeart,
  IconShieldHeart,
  IconUser,
} from "@/components/icons/AdoptaIcons";

interface UserMenuProps {
  name: string;
  email: string;
  role: Role;
  shelterSlug: string | null;
}

export function UserMenu({ name, email, role, shelterSlug }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const initial = (name.trim()[0] || email[0] || "U").toUpperCase();
  const firstName = name.trim().split(/\s+/)[0] || "Mi cuenta";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8DFD1] bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#2B241D] transition-all hover:border-[#D96B43]/50 hover:bg-[#FFF9F4]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3E8DC] font-display text-xs font-extrabold text-[#BF5832]">
          {initial}
        </span>
        <span className="hidden max-w-[110px] truncate sm:inline">{firstName}</span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className={`h-3.5 w-3.5 text-[#8C7E70] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white p-1.5 shadow-lg">
          <div className="border-b border-[#F4EFE6] px-3 py-2.5">
            <p className="truncate text-sm font-bold text-[#2B241D]">{name}</p>
            <p className="truncate text-xs text-[#8C7E70]">{email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/mis-publicaciones"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#2B241D] transition-colors hover:bg-[#FAF7F2]"
            >
              <IconUser className="h-4 w-4 text-[#D96B43]" />
              <span>Mis publicaciones</span>
            </Link>

            {role === "SHELTER" && (
              <Link
                href={shelterSlug ? `/refugios/${shelterSlug}` : "/mi-refugio"}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#2B241D] transition-colors hover:bg-[#FAF7F2]"
              >
                <IconHomeHeart className="h-4 w-4 text-[#5E7A60]" />
                <span>Mi perfil de refugio</span>
              </Link>
            )}

            {role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#2B241D] transition-colors hover:bg-[#FAF7F2]"
              >
                <IconShieldHeart className="h-4 w-4 text-[#D96B43]" />
                <span>Panel de Admin</span>
              </Link>
            )}
          </div>

          <div className="border-t border-[#F4EFE6] pt-1">
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
