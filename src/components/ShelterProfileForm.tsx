"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCamera,
  IconCheck,
  IconHomeHeart,
} from "@/components/icons/AdoptaIcons";

interface ShelterProfileFormProps {
  initialProfile: {
    displayName: string;
    slug: string;
    bio: string;
    avatarUrl: string | null;
    bannerUrl: string | null;
    instagramHandle: string;
    donationAlias: string;
    donationHolderName: string;
    donationNote: string;
    city: string;
    province: string;
  };
}

export function ShelterProfileForm({ initialProfile }: ShelterProfileFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [slug, setSlug] = useState(initialProfile.slug);
  const [bio, setBio] = useState(initialProfile.bio);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialProfile.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState<string | null>(initialProfile.bannerUrl);
  const [instagramHandle, setInstagramHandle] = useState(initialProfile.instagramHandle);
  const [donationAlias, setDonationAlias] = useState(initialProfile.donationAlias);
  const [donationHolderName, setDonationHolderName] = useState(
    initialProfile.donationHolderName
  );
  const [donationNote, setDonationNote] = useState(initialProfile.donationNote);
  const [city, setCity] = useState(initialProfile.city);
  const [province, setProvince] = useState(initialProfile.province);

  const [uploadingField, setUploadingField] = useState<"avatar" | "banner" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedSlug, setSavedSlug] = useState<string | null>(null);

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    target: "avatar" | "banner"
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingField(target);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "No se pudo subir la imagen.");
      }
      if (target === "avatar") setAvatarUrl(data.url);
      else setBannerUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error subiendo imagen.");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedSlug(null);

    try {
      const res = await fetch("/api/shelter-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          slug,
          bio,
          avatarUrl,
          bannerUrl,
          instagramHandle,
          donationAlias,
          donationHolderName,
          donationNote,
          city,
          province,
        }),
      });
      const data = (await res.json()) as {
        profile?: { slug: string };
        error?: string;
      };
      if (!res.ok || !data.profile) {
        setError(data.error || "No pudimos guardar los cambios.");
        return;
      }

      setSlug(data.profile.slug);
      setSavedSlug(data.profile.slug);
      router.refresh();
    } catch {
      setError("Error de conexión.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {savedSlug && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 px-4 py-3 text-sm text-[#3F5941]">
          <span className="inline-flex items-center gap-2 font-semibold">
            <IconCheck className="h-4 w-4" />
            ¡Perfil de refugio guardado!
          </span>
          <Link
            href={`/refugios/${savedSlug}`}
            className="font-bold text-[#2B241D] underline hover:text-[#D96B43]"
          >
            Ver mi perfil público →
          </Link>
        </div>
      )}

      {/* Vista previa Banner + Avatar */}
      <div className="overflow-hidden rounded-3xl border border-[#E8DFD1] bg-[#FAF7F2]">
        <div className="relative h-40 w-full bg-gradient-to-r from-[#E67D55] to-[#C4512A]">
          {bannerUrl && (
            <img src={bannerUrl} alt="Banner" className="h-full w-full object-cover" />
          )}
          <label className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2B241D]/80 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2B241D]">
            <IconCamera className="h-4 w-4" />
            <span>{uploadingField === "banner" ? "Subiendo..." : "Cambiar banner"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingField !== null}
              onChange={(e) => handleImageUpload(e, "banner")}
            />
          </label>
        </div>

        <div className="flex items-end gap-4 px-5 pb-5 -mt-10">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-white shadow-md">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Ícono" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#D96B43]">
                <IconHomeHeart className="h-9 w-9" />
              </div>
            )}
          </div>

          <label className="mb-1 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2 text-xs font-bold text-[#2B241D] hover:bg-[#FAF7F2]">
            <IconCamera className="h-4 w-4 text-[#D96B43]" />
            <span>{uploadingField === "avatar" ? "Subiendo..." : "Cambiar ícono / logo"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingField !== null}
              onChange={(e) => handleImageUpload(e, "avatar")}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Nombre del refugio o página *</span>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Enlace público (/refugios/...)</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="ej. refugio-huellitas"
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
        <span>Sobre el refugio / descripción</span>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Contá qué hacen, dónde rescatan y cómo trabaja el refugio..."
          className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Instagram (sin @)</span>
          <input
            type="text"
            value={instagramHandle}
            onChange={(e) => setInstagramHandle(e.target.value)}
            placeholder="ej. refugiohuellitas"
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Ciudad</span>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Provincia</span>
          <input
            type="text"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      {/* Donaciones voluntarias */}
      <div className="space-y-4 rounded-2xl border border-[#D96B43]/30 bg-[#FFF8F3] p-5">
        <div>
          <h2 className="font-display text-base font-bold text-[#9E4222]">
            Donaciones voluntarias (opcional)
          </h2>
          <p className="text-xs text-[#6E6256]">
            Se mostrará en tu perfil público con un botón para copiar el alias en un clic.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Alias / CBU / CVU</span>
            <input
              type="text"
              value={donationAlias}
              onChange={(e) => setDonationAlias(e.target.value)}
              placeholder="ej. refugio.huellitas.mp"
              className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Nombre del titular</span>
            <input
              type="text"
              value={donationHolderName}
              onChange={(e) => setDonationHolderName(e.target.value)}
              placeholder="ej. Asociación Civil Huellitas"
              className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Nota sobre las donaciones (opcional)</span>
          <input
            type="text"
            value={donationNote}
            onChange={(e) => setDonationNote(e.target.value)}
            placeholder="ej. Todo lo recaudado se destina a alimento balanceado y castraciones."
            className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {slug && (
          <Link
            href={`/refugios/${slug}`}
            className="text-sm font-bold text-[#5E7A60] hover:underline"
          >
            Ver mi perfil público →
          </Link>
        )}

        <button
          type="submit"
          disabled={saving || uploadingField !== null}
          className="cursor-pointer rounded-2xl bg-[#D96B43] px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#BF5832] disabled:opacity-60"
        >
          {saving ? "Guardando..." : "Guardar perfil de refugio"}
        </button>
      </div>
    </form>
  );
}
