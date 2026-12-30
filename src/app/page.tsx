import Link from "next/link";
import type { AgeCategory, PetSex, PetSize, Species } from "@prisma/client";
import { getAllPetsForCatalog, type PetFilters } from "@/lib/pets";
import { PetCatalog } from "@/components/PetCatalog";
import {
  IconAllPets,
  IconHeartWarm,
} from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingle(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const VALID_SPECIES: Species[] = ["DOG", "CAT", "RABBIT", "BIRD", "OTHER"];
const VALID_SIZES: PetSize[] = ["SMALL", "MEDIUM", "LARGE", "NA"];
const VALID_AGES: AgeCategory[] = ["BABY", "YOUNG", "ADULT", "SENIOR"];
const VALID_SEXES: PetSex[] = ["MALE", "FEMALE", "UNKNOWN"];

export default async function HomePage({ searchParams }: HomePageProps) {
  const raw = await searchParams;

  const rawSpecies = getSingle(raw.species) as Species | undefined;
  const rawSize = getSingle(raw.size) as PetSize | undefined;
  const rawAge = getSingle(raw.age) as AgeCategory | undefined;
  const rawSex = getSingle(raw.sex) as PetSex | undefined;

  const initialFilters: PetFilters = {
    q: getSingle(raw.q)?.trim() || undefined,
    location: getSingle(raw.location)?.trim() || undefined,
    species: rawSpecies && VALID_SPECIES.includes(rawSpecies) ? rawSpecies : undefined,
    size: rawSize && VALID_SIZES.includes(rawSize) ? rawSize : undefined,
    age: rawAge && VALID_AGES.includes(rawAge) ? rawAge : undefined,
    sex: rawSex && VALID_SEXES.includes(rawSex) ? rawSex : undefined,
    vaccinated: getSingle(raw.vaccinated) === "1",
    neutered: getSingle(raw.neutered) === "1",
    goodWithKids: getSingle(raw.goodWithKids) === "1",
    goodWithDogs: getSingle(raw.goodWithDogs) === "1",
    goodWithCats: getSingle(raw.goodWithCats) === "1",
    includeAdopted: getSingle(raw.includeAdopted) === "1",
  };

  const { pets } = await getAllPetsForCatalog();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E8DFD1] bg-gradient-to-br from-[#FFF9F2] via-[#FFFFFF] to-[#F6EFE4] p-6 shadow-xs sm:p-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5E7A60]/30 bg-[#5E7A60]/10 px-3 py-1 text-xs font-semibold text-[#3F5941]">
            <IconHeartWarm className="h-3.5 w-3.5 text-[#5E7A60]" />
            100% gratuito · Sin fines de lucro · Sin registro para buscar
          </span>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#2B241D] sm:text-4xl">
            Encontrá a tu próximo compañero y dale un hogar responsable
          </h1>

          <p className="mt-3 text-base text-[#574C42] sm:text-lg">
            Perros, gatos, conejos, aves y más animales buscando familia. Explorá libremente y
            escribí directo por WhatsApp a quien lo tiene en tránsito o adopción.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#catalogo"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#BF5832]"
            >
              <IconAllPets className="h-4 w-4" />
              Ver animales en adopción
            </a>
            <Link
              href="/publicar"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8DFD1] bg-white px-5 py-2.5 text-sm font-semibold text-[#2B241D] transition-colors hover:bg-[#FAF7F2]"
            >
              Dar en adopción gratis
            </Link>
          </div>
        </div>
      </section>

      {/* Catálogo con filtros instantáneos */}
      <PetCatalog initialPets={pets} initialFilters={initialFilters} />
    </div>
  );
}
