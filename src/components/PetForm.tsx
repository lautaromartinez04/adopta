"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AgeUnit, PetSex, PetSize, PetStatus, Species } from "@prisma/client";
import {
  AGE_LABEL,
  MAX_PHOTOS_PER_PET,
  SEX_LABEL,
  SIZE_LABEL,
  SPECIES_OPTIONS,
} from "@/lib/constants";
import { computeAgeFields } from "@/lib/age";
import {
  IconCamera,
  IconCheck,
  IconClose,
  IconShieldHeart,
  SpeciesIcon,
} from "@/components/icons/AdoptaIcons";

export interface PetFormInitialData {
  id: string;
  slug: string;
  name: string | null;
  species: Species;
  speciesOther: string | null;
  status: PetStatus;
  ageValue: number | null;
  ageUnit: AgeUnit;
  size: PetSize;
  sex: PetSex;
  breed: string | null;
  city: string;
  province: string;
  description: string;
  vaccinated: boolean;
  neutered: boolean;
  dewormed: boolean;
  goodWithKids: boolean;
  goodWithDogs: boolean;
  goodWithCats: boolean;
  whatsappPhone: string;
  photos: string[];
}

interface PetFormProps {
  mode: "create" | "edit";
  initialData?: PetFormInitialData;
  defaultWhatsApp?: string | null;
  defaultCity?: string | null;
}

export function PetForm({
  mode,
  initialData,
  defaultWhatsApp,
  defaultCity,
}: PetFormProps) {
  const router = useRouter();

  const [species, setSpecies] = useState<Species>(initialData?.species ?? "DOG");
  const [speciesOther, setSpeciesOther] = useState(initialData?.speciesOther ?? "");
  const [name, setName] = useState(initialData?.name ?? "");
  const [ageUnit, setAgeUnit] = useState<AgeUnit>(initialData?.ageUnit ?? "MONTHS");
  const [ageValue, setAgeValue] = useState<string>(
    initialData?.ageValue ? String(initialData.ageValue) : ""
  );
  const [size, setSize] = useState<PetSize>(initialData?.size ?? "MEDIUM");
  const [sex, setSex] = useState<PetSex>(initialData?.sex ?? "UNKNOWN");
  const [breed, setBreed] = useState(initialData?.breed ?? "");
  const [city, setCity] = useState(initialData?.city ?? defaultCity ?? "");
  const [province, setProvince] = useState(initialData?.province ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [whatsappPhone, setWhatsappPhone] = useState(
    initialData?.whatsappPhone ?? defaultWhatsApp ?? ""
  );

  const [vaccinated, setVaccinated] = useState(initialData?.vaccinated ?? false);
  const [neutered, setNeutered] = useState(initialData?.neutered ?? false);
  const [dewormed, setDewormed] = useState(initialData?.dewormed ?? false);
  const [goodWithKids, setGoodWithKids] = useState(initialData?.goodWithKids ?? false);
  const [goodWithDogs, setGoodWithDogs] = useState(initialData?.goodWithDogs ?? false);
  const [goodWithCats, setGoodWithCats] = useState(initialData?.goodWithCats ?? false);

  const [photos, setPhotos] = useState<string[]>(initialData?.photos ?? []);
  const [uploading, setUploading] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(mode === "edit");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const parsedAge = ageValue.trim() ? Number(ageValue) : null;
  const computedAge = computeAgeFields({ ageValue: parsedAge, ageUnit });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS_PER_PET - photos.length;
    if (remaining <= 0) {
      setError(`Ya alcanzaste el máximo de ${MAX_PHOTOS_PER_PET} fotos por animal.`);
      return;
    }

    const toUpload = files.slice(0, remaining);
    setError("");
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of toUpload) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/uploads", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.error || "No pudimos subir la imagen.");
        }
        uploadedUrls.push(data.url);
      }
      setPhotos((prev) => [...prev, ...uploadedUrls].slice(0, MAX_PHOTOS_PER_PET));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir las fotos.");
    } finally {
      setUploading(false);
    }
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function makeCover(index: number) {
    if (index === 0) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      return [chosen, ...copy];
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (photos.length === 0) {
      setError("Subí al menos 1 foto del animal.");
      return;
    }
    if (mode === "create" && !acceptedRules) {
      setError(
        "Debés confirmar que la adopción es 100% gratuita y aceptar el aviso de responsabilidad."
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        action: mode === "edit" ? "edit" : undefined,
        name: name.trim() || undefined,
        species,
        speciesOther: species === "OTHER" ? speciesOther.trim() : undefined,
        ageValue: ageUnit === "UNKNOWN" ? null : parsedAge,
        ageUnit,
        size,
        sex,
        breed: breed.trim() || undefined,
        city: city.trim(),
        province: province.trim(),
        description: description.trim(),
        vaccinated,
        neutered,
        dewormed,
        goodWithKids,
        goodWithDogs,
        goodWithCats,
        whatsappPhone: whatsappPhone.trim(),
        photos,
        acceptedRules,
      };

      const url = mode === "create" ? "/api/pets" : `/api/pets/${initialData!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        post?: { slug: string };
        error?: string;
      };

      if (!res.ok || !data.post) {
        setError(data.error || "No pudimos guardar la publicación.");
        setSaving(false);
        return;
      }

      router.push(`/animales/${data.post.slug}`);
      router.refresh();
    } catch {
      setError("Error de conexión. Intentá nuevamente.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* 1. Especie */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-[#2B241D]">
          1. ¿Qué animal estás dando en adopción? *
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {SPECIES_OPTIONS.map((opt) => {
            const active = species === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSpecies(opt.value)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-sm font-semibold transition-all ${
                  active
                    ? "border-[#D96B43] bg-[#D96B43] text-white shadow-xs"
                    : "border-[#E8DFD1] bg-[#FAF7F2] text-[#4A4037] hover:border-[#D96B43]/50 hover:bg-white"
                }`}
              >
                <SpeciesIcon species={opt.value} className="h-7 w-7" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {species === "OTHER" && (
          <input
            type="text"
            required
            value={speciesOther}
            onChange={(e) => setSpeciesOther(e.target.value)}
            placeholder="Especificá qué animal es (ej. Cobayo, Tortuga, Hámster...)"
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        )}
      </div>

      {/* 2. Fotos (máx. 3) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-bold text-[#2B241D]">
            2. Fotos del animal * (máximo {MAX_PHOTOS_PER_PET})
          </label>
          <span className="text-xs font-medium text-[#6E6256]">
            {photos.length} / {MAX_PHOTOS_PER_PET} subidas
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {photos.map((url, index) => (
            <div
              key={url}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E8DFD1] bg-[#EFE7DA]"
            >
              <img src={url} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" />
              <div className="absolute left-2 top-2">
                {index === 0 ? (
                  <span className="rounded-full bg-[#D96B43] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Portada
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => makeCover(index)}
                    className="cursor-pointer rounded-full bg-[#2B241D]/75 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#2B241D]"
                  >
                    Hacer portada
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => removePhoto(index)}
                aria-label="Quitar foto"
                className="absolute right-2 top-2 cursor-pointer rounded-full bg-black/65 p-1.5 text-white hover:bg-black"
              >
                <IconClose className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {photos.length < MAX_PHOTOS_PER_PET && (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D8CBB8] bg-[#FAF7F2] p-4 text-center transition-colors hover:border-[#D96B43] hover:bg-[#FFF9F4]">
              <IconCamera className="h-7 w-7 text-[#D96B43]" />
              <span className="text-xs font-bold text-[#2B241D]">
                {uploading ? "Optimizando foto..." : "Subir foto"}
              </span>
              <span className="text-[11px] text-[#8C7E70]">JPG, PNG o WebP (se comprime sola)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {/* 3. Datos básicos + Edad automática */}
      <div className="space-y-4">
        <p className="text-sm font-bold text-[#2B241D]">3. Datos del animal</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Nombre (opcional)</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Si no tiene nombre, dejalo vacío"
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Raza (opcional)</span>
            <input
              type="text"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              placeholder="Ej. Mestizo, Atigrado..."
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* Edad simplificada */}
        <div className="rounded-2xl border border-[#E8DFD1] bg-[#FAF7F2] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#4A4037]">Edad aproximada</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5E7A60]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#3F5941]">
              <IconCheck className="h-3 w-3" />
              Categoría automática: {AGE_LABEL[computedAge.ageCategory]}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <select
              value={ageUnit}
              onChange={(e) => setAgeUnit(e.target.value as AgeUnit)}
              className="rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
            >
              <option value="MONTHS">Meses</option>
              <option value="YEARS">Años</option>
              <option value="UNKNOWN">No se sabe la edad</option>
            </select>

            {ageUnit !== "UNKNOWN" && (
              <input
                type="number"
                min={1}
                max={ageUnit === "MONTHS" ? 240 : 30}
                required
                value={ageValue}
                onChange={(e) => setAgeValue(e.target.value)}
                placeholder={ageUnit === "MONTHS" ? "Ej. 4" : "Ej. 2"}
                className="rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Tamaño</span>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value as PetSize)}
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            >
              {(["SMALL", "MEDIUM", "LARGE", "NA"] as const).map((k) => (
                <option key={k} value={k}>
                  {SIZE_LABEL[k]}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Sexo</span>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as PetSex)}
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            >
              {(["MALE", "FEMALE", "UNKNOWN"] as const).map((k) => (
                <option key={k} value={k}>
                  {SEX_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Salud y convivencia */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#574C42]">
            Salud y convivencia (marcá lo que corresponda)
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Vacunado", active: vaccinated, toggle: () => setVaccinated((v) => !v) },
              { label: "Castrado", active: neutered, toggle: () => setNeutered((v) => !v) },
              { label: "Desparasitado", active: dewormed, toggle: () => setDewormed((v) => !v) },
              { label: "Apto niños", active: goodWithKids, toggle: () => setGoodWithKids((v) => !v) },
              { label: "Apto perros", active: goodWithDogs, toggle: () => setGoodWithDogs((v) => !v) },
              { label: "Apto gatos", active: goodWithCats, toggle: () => setGoodWithCats((v) => !v) },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  item.active
                    ? "border-[#5E7A60] bg-[#5E7A60] text-white"
                    : "border-[#E8DFD1] bg-[#FAF7F2] text-[#4A4037] hover:border-[#5E7A60]/50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Ubicación, Historia y WhatsApp */}
      <div className="space-y-4">
        <p className="text-sm font-bold text-[#2B241D]">4. Ubicación, historia y contacto</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Ciudad / Barrio * (nunca dirección exacta)</span>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ej. Palermo, Córdoba, Rosario..."
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
            <span>Provincia *</span>
            <input
              type="text"
              required
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Ej. CABA, Buenos Aires, Córdoba..."
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>Historia y carácter del animal *</span>
          <textarea
            required
            rows={4}
            minLength={15}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contá cómo es, sus costumbres, qué tipo de hogar necesita..."
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
          <span>WhatsApp de contacto * (sin 0 ni 15)</span>
          <input
            type="tel"
            required
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
            placeholder="Ej. 3514123456 o 1155551234"
            className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      {/* Declaración obligatoria */}
      {mode === "create" && (
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#D96B43]/35 bg-[#FFF8F3] p-4 text-xs leading-relaxed text-[#4A4037]">
          <input
            type="checkbox"
            checked={acceptedRules}
            onChange={(e) => setAcceptedRules(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-[#D96B43]"
          />
          <span>
            <strong className="text-[#9E4222]">Declaración obligatoria:</strong> Declaro que esta
            adopción es <strong>100% gratuita y sin fines de lucro</strong> (está prohibida la
            venta), y entiendo que <strong>Adoptá es solo un medio de comunicación</strong>, por lo
            que la responsabilidad de verificar que el animal vaya a una familia responsable es mía.
          </span>
        </label>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#D96B43] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#BF5832] disabled:opacity-60 sm:w-auto"
        >
          <IconShieldHeart className="h-4 w-4" />
          <span>
            {saving
              ? "Guardando..."
              : mode === "create"
                ? "Publicar en adopción gratuita"
                : "Guardar cambios"}
          </span>
        </button>
      </div>
    </form>
  );
}
