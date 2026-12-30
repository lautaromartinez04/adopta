"use client";

import { useState } from "react";
import Link from "next/link";
import type { ReportStatus, Role } from "@prisma/client";
import {
  IconAlert,
  IconCheck,
  IconHomeHeart,
  IconSearch,
  IconShieldHeart,
  IconUser,
} from "@/components/icons/AdoptaIcons";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  city: string | null;
  postsCount: number;
  createdAt: string;
  shelterSlug: string | null;
  shelterDisplayName: string | null;
}

export interface AdminReportRow {
  id: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  createdAt: string;
  petPost: {
    id: string;
    slug: string;
    name: string | null;
    species: string;
    city: string;
    authorName: string;
    authorEmail: string;
  };
}

interface AdminDashboardProps {
  initialUsers: AdminUserRow[];
  initialReports: AdminReportRow[];
}

export function AdminDashboard({ initialUsers, initialReports }: AdminDashboardProps) {
  const [tab, setTab] = useState<"users" | "reports">("users");
  const [users, setUsers] = useState(initialUsers);
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const openReportsCount = reports.filter((r) => r.status === "OPEN").length;

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.shelterDisplayName ?? "").toLowerCase().includes(q)
    );
  });

  async function toggleShelter(user: AdminUserRow) {
    const enable = user.role !== "SHELTER";
    setBusyId(user.id);
    setNotice("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}/shelter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enable }),
      });
      const data = (await res.json()) as {
        role?: Role;
        shelterSlug?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setNotice(data.error || "No pudimos actualizar la cuenta.");
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id
            ? {
                ...u,
                role: data.role ?? u.role,
                shelterSlug: data.shelterSlug ?? u.shelterSlug,
              }
            : u
        )
      );
      setNotice(
        enable
          ? `Perfil de Refugio activado para ${user.name}.`
          : `Perfil de Refugio desactivado para ${user.name}.`
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleReportAction(
    report: AdminReportRow,
    action: "dismiss" | "review" | "delete_post"
  ) {
    if (
      action === "delete_post" &&
      !window.confirm(
        "¿Eliminar esta publicación y sus fotos definitivamente por incumplir las reglas?"
      )
    ) {
      return;
    }

    setBusyId(report.id);
    setNotice("");
    try {
      const res = await fetch(`/api/admin/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        setNotice("No pudimos procesar la acción.");
        return;
      }

      if (action === "delete_post") {
        setReports((prev) => prev.filter((r) => r.petPost.id !== report.petPost.id));
        setNotice("Publicación eliminada y reportes limpiados.");
      } else {
        const nextStatus: ReportStatus = action === "dismiss" ? "DISMISSED" : "REVIEWED";
        setReports((prev) =>
          prev.map((r) => (r.id === report.id ? { ...r, status: nextStatus } : r))
        );
        setNotice(
          action === "dismiss" ? "Reporte descartado." : "Reporte marcado como revisado."
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43]/12 px-3 py-1 text-xs font-bold text-[#BF5832]">
            <IconShieldHeart className="h-3.5 w-3.5" />
            Panel de Administración
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#2B241D] sm:text-3xl">
            Gestión de Refugios y Moderación
          </h1>
          <p className="mt-1 text-sm text-[#6E6256]">
            Activá cuentas verificadas de refugios/rescatistas y revisá reportes anti-venta.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === "users"
                ? "border-[#D96B43] bg-[#D96B43] text-white"
                : "border-[#E8DFD1] bg-white text-[#4A4037] hover:bg-[#FAF7F2]"
            }`}
          >
            <IconUser className="h-4 w-4" />
            <span>Cuentas ({users.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("reports")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === "reports"
                ? "border-[#D96B43] bg-[#D96B43] text-white"
                : "border-[#E8DFD1] bg-white text-[#4A4037] hover:bg-[#FAF7F2]"
            }`}
          >
            <IconAlert className="h-4 w-4" />
            <span>Reportes</span>
            {openReportsCount > 0 && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                {openReportsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {notice && (
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 px-4 py-2 text-xs font-semibold text-[#3F5941]">
          <IconCheck className="h-4 w-4" />
          {notice}
        </div>
      )}

      {tab === "users" ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E70]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cuenta por nombre o email..."
              className="w-full rounded-xl border border-[#E8DFD1] bg-white py-2.5 pl-10 pr-3 text-sm text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#E8DFD1] bg-white shadow-xs">
            <div className="divide-y divide-[#F4EFE6]">
              {filteredUsers.map((user) => {
                const isShelter = user.role === "SHELTER";
                const isAdmin = user.role === "ADMIN";
                const isBusy = busyId === user.id;

                return (
                  <div
                    key={user.id}
                    className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-[#2B241D]">
                          {user.name}
                        </span>
                        {isAdmin && (
                          <span className="rounded-full bg-[#2B241D] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            ADMIN
                          </span>
                        )}
                        {isShelter && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#5E7A60]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#3F5941]">
                            <IconHomeHeart className="h-3 w-3" />
                            Refugio activo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6E6256]">
                        {user.email} · {user.postsCount}{" "}
                        {user.postsCount === 1 ? "publicación" : "publicaciones"}
                        {user.city ? ` · ${user.city}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isShelter && user.shelterSlug && (
                        <Link
                          href={`/refugios/${user.shelterSlug}`}
                          className="rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#2B241D] hover:bg-[#EFE7DA]"
                        >
                          Ver perfil público
                        </Link>
                      )}

                      {!isAdmin && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleShelter(user)}
                          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-colors disabled:opacity-50 ${
                            isShelter
                              ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                              : "bg-[#5E7A60] text-white hover:bg-[#4B644D]"
                          }`}
                        >
                          {isBusy
                            ? "Actualizando..."
                            : isShelter
                              ? "Desactivar Refugio"
                              : "Activar modo Refugio"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D8CBB8] bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-[#2B241D]">
                No hay reportes registrados
              </p>
              <p className="mt-1 text-sm text-[#6E6256]">
                Cuando algún usuario reporte una publicación sospechosa, aparecerá aquí.
              </p>
            </div>
          ) : (
            reports.map((report) => {
              const isBusy = busyId === report.id;
              return (
                <div
                  key={report.id}
                  className="rounded-3xl border border-[#E8DFD1] bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-red-700">
                      <IconAlert className="h-3.5 w-3.5" />
                      {report.reason}
                    </span>
                    <span className="text-xs font-semibold text-[#6E6256]">
                      Estado:{" "}
                      {report.status === "OPEN"
                        ? "Abierto"
                        : report.status === "REVIEWED"
                          ? "Revisado"
                          : "Descartado"}
                    </span>
                  </div>

                  {report.details && (
                    <p className="rounded-xl bg-[#FAF7F2] p-3 text-sm text-[#4A4037]">
                      {report.details}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F4EFE6] pt-3 text-xs text-[#6E6256]">
                    <div>
                      Publicación:{" "}
                      <Link
                        href={`/animales/${report.petPost.slug}`}
                        className="font-bold text-[#D96B43] hover:underline"
                      >
                        {report.petPost.name || report.petPost.species} ({report.petPost.city})
                      </Link>{" "}
                      · Autor: {report.petPost.authorName} ({report.petPost.authorEmail})
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {report.status === "OPEN" && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReportAction(report, "dismiss")}
                            className="cursor-pointer rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-1.5 font-semibold text-[#4A4037] hover:bg-[#EFE7DA]"
                          >
                            Descartar
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReportAction(report, "review")}
                            className="cursor-pointer rounded-xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 px-3 py-1.5 font-semibold text-[#3F5941] hover:bg-[#5E7A60]/20"
                          >
                            Marcar revisado
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReportAction(report, "delete_post")}
                        className="cursor-pointer rounded-xl bg-red-600 px-3 py-1.5 font-bold text-white hover:bg-red-700"
                      >
                        Eliminar publicación
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
