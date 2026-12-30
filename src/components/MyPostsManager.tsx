"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PetStatus, Species } from "@prisma/client";
import {
  STATUS_META,
  getPetDisplayName,
  getSpeciesDisplay,
} from "@/lib/constants";
import {
  IconCheck,
  IconClock,
  IconPlusCircle,
  IconUser,
  SpeciesIcon,
} from "@/components/icons/AdoptaIcons";

export interface MyPostItem {
  id: string;
  slug: string;
  name: string | null;
  species: Species;
  speciesOther: string | null;
  status: PetStatus;
  city: string;
  province: string;
  renewedAt: string;
  coverUrl: string | null;
}

interface MyPostsManagerProps {
  initialPosts: MyPostItem[];
  user: {
    name: string;
    email: string;
    whatsappPhone: string | null;
    city: string | null;
  };
}

export function MyPostsManager({ initialPosts, user }: MyPostsManagerProps) {
  const router = useRouter();
  const [posts, setPosts] = useState(initialPosts);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  // Perfil
  const [profileName, setProfileName] = useState(user.name);
  const [profileWhatsApp, setProfileWhatsApp] = useState(user.whatsappPhone ?? "");
  const [profileCity, setProfileCity] = useState(user.city ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  async function changeStatus(id: string, status: PetStatus) {
    setBusyId(id);
    setFeedback("");
    try {
      const res = await fetch(`/api/pets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", status }),
      });
      if (res.ok) {
        setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
        setFeedback("Estado actualizado.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function renewPost(id: string) {
    setBusyId(id);
    setFeedback("");
    try {
      const res = await fetch(`/api/pets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "renew" }),
      });
      if (res.ok) {
        const nowIso = new Date().toISOString();
        setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, renewedAt: nowIso } : p)));
        setFeedback("Publicación renovada por 1 mes más.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deletePost(id: string, label: string) {
    if (!window.confirm(`¿Seguro que querés eliminar la publicación de "${label}"?`)) {
      return;
    }
    setBusyId(id);
    setFeedback("");
    try {
      const res = await fetch(`/api/pets/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
        setFeedback("Publicación eliminada.");
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          whatsappPhone: profileWhatsApp,
          city: profileCity,
        }),
      });
      if (res.ok) {
        setProfileMsg("Perfil guardado.");
        router.refresh();
      } else {
        setProfileMsg("No se pudo guardar.");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Listado de publicaciones */}
      <div className="space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#2B241D] sm:text-3xl">
              Mis publicaciones
            </h1>
            <p className="text-sm text-[#6E6256]">
              Actualizá el estado, editá datos o fotos, renová o eliminá tus publicaciones.
            </p>
          </div>
          <Link
            href="/publicar"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D96B43] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#BF5832]"
          >
            <IconPlusCircle className="h-4 w-4" />
            Nueva publicación
          </Link>
        </div>

        {feedback && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 px-3.5 py-2 text-xs font-semibold text-[#3F5941]">
            <IconCheck className="h-4 w-4" />
            {feedback}
          </div>
        )}

        {posts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D8CBB8] bg-white p-10 text-center">
            <p className="font-display text-lg font-bold text-[#2B241D]">
              Todavía no publicaste ningún animal
            </p>
            <p className="mt-1 text-sm text-[#6E6256]">
              Subí hasta 3 fotos y ayudalo a encontrar una familia responsable.
            </p>
            <Link
              href="/publicar"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#BF5832]"
            >
              <IconPlusCircle className="h-4 w-4" />
              Publicar ahora
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const displayName = getPetDisplayName(post.name, post.species, post.speciesOther);
              const speciesLabel = getSpeciesDisplay(post.species, post.speciesOther);
              const statusMeta = STATUS_META[post.status];
              const isBusy = busyId === post.id;
              const renewedDate = new Intl.DateTimeFormat("es-AR", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }).format(new Date(post.renewedAt));

              return (
                <div
                  key={post.id}
                  className="flex flex-col gap-4 rounded-3xl border border-[#E8DFD1] bg-white p-4 shadow-xs sm:flex-row"
                >
                  <Link
                    href={`/animales/${post.slug}`}
                    className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-[#EFE7DA] sm:w-44"
                  >
                    {post.coverUrl ? (
                      <img
                        src={post.coverUrl}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#8C7E70]">
                        Sin foto
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD1] bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-semibold text-[#4A4037]">
                          <SpeciesIcon species={post.species} className="h-3.5 w-3.5 text-[#D96B43]" />
                          {speciesLabel}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </div>

                      <Link
                        href={`/animales/${post.slug}`}
                        className="mt-1.5 block font-display text-lg font-bold text-[#2B241D] hover:text-[#D96B43]"
                      >
                        {displayName}
                      </Link>
                      <p className="text-xs text-[#6E6256]">
                        {post.city}, {post.province} · Renovado: {renewedDate}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#F4EFE6] pt-3">
                      <select
                        value={post.status}
                        disabled={isBusy}
                        onChange={(e) => changeStatus(post.id, e.target.value as PetStatus)}
                        aria-label="Cambiar estado"
                        className="rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-semibold text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
                      >
                        <option value="AVAILABLE">Disponible</option>
                        <option value="IN_PROCESS">En proceso</option>
                        <option value="ADOPTED">Adoptado</option>
                      </select>

                      <Link
                        href={`/mis-publicaciones/${post.id}/editar`}
                        className="rounded-xl border border-[#E8DFD1] bg-white px-3 py-1.5 text-xs font-semibold text-[#2B241D] hover:bg-[#FAF7F2]"
                      >
                        Editar
                      </Link>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => renewPost(post.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#5E7A60]/35 bg-[#5E7A60]/10 px-3 py-1.5 text-xs font-semibold text-[#3F5941] hover:bg-[#5E7A60]/20 disabled:opacity-50"
                      >
                        <IconClock className="h-3.5 w-3.5" />
                        Renovar (+1 mes)
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => deletePost(post.id, displayName)}
                        className="ml-auto cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Columna derecha: Mi Perfil */}
      <aside className="lg:col-span-4">
        <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D96B43]/12 text-[#D96B43]">
              <IconUser className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#2B241D]">Mi perfil</h2>
              <p className="text-xs text-[#6E6256]">{user.email}</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-3.5">
            <label className="block space-y-1 text-xs font-semibold text-[#574C42]">
              <span>Nombre visible</span>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-[#574C42]">
              <span>WhatsApp por defecto (sin 0 ni 15)</span>
              <input
                type="tel"
                value={profileWhatsApp}
                onChange={(e) => setProfileWhatsApp(e.target.value)}
                placeholder="Ej. 3514123456"
                className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-[#574C42]">
              <span>Ciudad por defecto</span>
              <input
                type="text"
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                placeholder="Ej. Córdoba"
                className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full cursor-pointer rounded-xl bg-[#2B241D] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#43392F] disabled:opacity-60"
            >
              {savingProfile ? "Guardando..." : "Guardar perfil"}
            </button>

            {profileMsg && (
              <p className="text-center text-xs font-semibold text-[#5E7A60]">{profileMsg}</p>
            )}
          </form>
        </div>
      </aside>
    </div>
  );
}
