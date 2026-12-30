import type {
  AgeCategory,
  PetSex,
  PetSize,
  PetStatus,
  Species,
} from "@prisma/client";

export const MAX_PHOTOS_PER_PET = 3;

export const SPECIES_OPTIONS: {
  value: Species;
  label: string;
  plural: string;
  singularLower: string;
}[] = [
  { value: "DOG", label: "Perro", plural: "Perros", singularLower: "perro" },
  { value: "CAT", label: "Gato", plural: "Gatos", singularLower: "gato" },
  { value: "RABBIT", label: "Conejo", plural: "Conejos", singularLower: "conejo" },
  { value: "BIRD", label: "Ave", plural: "Aves", singularLower: "ave" },
  { value: "OTHER", label: "Otro", plural: "Otros", singularLower: "animal" },
];

export const SPECIES_LABEL: Record<Species, string> = {
  DOG: "Perro",
  CAT: "Gato",
  RABBIT: "Conejo",
  BIRD: "Ave",
  OTHER: "Otro",
};

export const STATUS_META: Record<
  PetStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  AVAILABLE: {
    label: "Disponible",
    badgeClass: "bg-[#5E7A60]/12 text-[#3F5941] border-[#5E7A60]/30",
    dotClass: "bg-[#5E7A60]",
  },
  IN_PROCESS: {
    label: "En proceso",
    badgeClass: "bg-[#D99B26]/15 text-[#9A6B12] border-[#D99B26]/35",
    dotClass: "bg-[#D99B26]",
  },
  ADOPTED: {
    label: "Adoptado",
    badgeClass: "bg-[#78716C]/15 text-[#57534E] border-[#78716C]/30",
    dotClass: "bg-[#78716C]",
  },
};

export const AGE_LABEL: Record<AgeCategory, string> = {
  BABY: "Cachorro / Cría",
  YOUNG: "Joven",
  ADULT: "Adulto",
  SENIOR: "Senior",
};

export const SIZE_LABEL: Record<PetSize, string> = {
  SMALL: "Chico",
  MEDIUM: "Mediano",
  LARGE: "Grande",
  NA: "No aplica",
};

export const SEX_LABEL: Record<PetSex, string> = {
  MALE: "Macho",
  FEMALE: "Hembra",
  UNKNOWN: "No especificado",
};

export function getSpeciesDisplay(species: Species, speciesOther?: string | null): string {
  if (species === "OTHER" && speciesOther?.trim()) {
    return speciesOther.trim();
  }
  return SPECIES_LABEL[species];
}

export function getPetDisplayName(
  name: string | null | undefined,
  species: Species,
  speciesOther?: string | null
): string {
  if (name && name.trim().length > 0) {
    return name.trim();
  }
  const sp = getSpeciesDisplay(species, speciesOther);
  return `${sp} en adopción`;
}

export function normalizeWhatsAppPhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Formatea automáticamente el número argentino para enlaces de WhatsApp (wa.me):
 * agrega `549` por defecto sin obligar al usuario a escribirlo.
 */
export function formatWhatsAppForLink(phone: string): string {
  let digits = normalizeWhatsAppPhone(phone);
  if (!digits) return "";
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.startsWith("549") && digits.length >= 12) {
    return digits;
  }
  if (digits.startsWith("54") && digits.length >= 12) {
    return `549${digits.slice(2)}`;
  }
  return `549${digits}`;
}

export function buildWhatsAppUrl(params: {
  phone: string;
  authorName: string;
  petName?: string | null;
  species: Species;
  speciesOther?: string | null;
  postUrl: string;
}): string {
  const digits = formatWhatsAppForLink(params.phone);
  const subject = params.petName?.trim()
    ? `a ${params.petName.trim()}`
    : `este ${
        params.species === "OTHER" && params.speciesOther?.trim()
          ? params.speciesOther.trim().toLowerCase()
          : SPECIES_OPTIONS.find((s) => s.value === params.species)?.singularLower ?? "animal"
      }`;

  const text = `¡Hola ${params.authorName}! Vi ${subject} en Adoptá y me gustaría saber más para adoptarlo. Publicación: ${params.postUrl}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
