"use client";

import { useEffect, useMemo, useState } from "react";
import type { AgeCategory, PetSex, PetSize, Species } from "@prisma/client";
import { AGE_LABEL, SEX_LABEL, SIZE_LABEL, SPECIES_OPTIONS } from "@/lib/constants";
import type { PetFilters } from "@/lib/pets";
import type { PetWithRelations } from "@/lib/sample-data";
import { PetCard } from "@/components/PetCard";
import {
  IconFilter,
  IconLocation,
  IconReset,
  IconSearch,
  IconSliders,
  SpeciesIcon,
} from "@/components/icons/AdoptaIcons";

interface PetCatalogProps {
  initialPets: PetWithRelations[];
  initialFilters: PetFilters;
}

export function PetCatalog({ initialPets, initialFilters }: PetCatalogProps) {
  const [species, setSpecies] = useState<Species | undefined>(initialFilters.species);
  const [q, setQ] = useState(initialFilters.q ?? "");
  const [location, setLocation] = useState(initialFilters.location ?? "");
  const [size, setSize] = useState<PetSize | "">(initialFilters.size ?? "");
  const [age, setAge] = useState<AgeCategory | "">(initialFilters.age ?? "");
  const [sex, setSex] = useState<PetSex | "">(initialFilters.sex ?? "");
  const [vaccinated, setVaccinated] = useState(Boolean(initialFilters.vaccinated));
  const [neutered, setNeutered] = useState(Boolean(initialFilters.neutered));
  const [goodWithKids, setGoodWithKids] = useState(Boolean(initialFilters.goodWithKids));
  const [goodWithDogs, setGoodWithDogs] = useState(Boolean(initialFilters.goodWithDogs));
  const [goodWithCats, setGoodWithCats] = useState(Boolean(initialFilters.goodWithCats));
  const [includeAdopted, setIncludeAdopted] = useState(Boolean(initialFilters.includeAdopted));
  const [showMore, setShowMore] = useState(
    Boolean(
      initialFilters.size ||
        initialFilters.age ||
        initialFilters.sex ||
        initialFilters.vaccinated ||
        initialFilters.neutered ||
        initialFilters.goodWithKids ||
        initialFilters.goodWithDogs ||
        initialFilters.goodWithCats ||
        initialFilters.includeAdopted
    )
  );

  // Sincroniza la URL sin recargar la página (mantiene enlaces compartibles a 0ms)
  useEffect(() => {
    const params = new URLSearchParams();
    if (species) params.set("species", species);
    if (q.trim()) params.set("q", q.trim());
    if (location.trim()) params.set("location", location.trim());
    if (size) params.set("size", size);
    if (age) params.set("age", age);
    if (sex) params.set("sex", sex);
    if (vaccinated) params.set("vaccinated", "1");
    if (neutered) params.set("neutered", "1");
    if (goodWithKids) params.set("goodWithKids", "1");
    if (goodWithDogs) params.set("goodWithDogs", "1");
    if (goodWithCats) params.set("goodWithCats", "1");
    if (includeAdopted) params.set("includeAdopted", "1");

    const qs = params.toString();
    const nextUrl = qs ? `/?${qs}` : "/";
    window.history.replaceState(null, "", nextUrl);
  }, [
    species,
    q,
    location,
    size,
    age,
    sex,
    vaccinated,
    neutered,
    goodWithKids,
    goodWithDogs,
    goodWithCats,
    includeAdopted,
  ]);

  const filteredPets = useMemo(() => {
    const queryLower = q.trim().toLowerCase();
    const locLower = location.trim().toLowerCase();

    return initialPets.filter((pet) => {
      if (!includeAdopted && pet.status === "ADOPTED") return false;
      if (species && pet.species !== species) return false;
      if (size && pet.size !== size) return false;
      if (age && pet.ageCategory !== age) return false;
      if (sex && pet.sex !== sex) return false;
      if (vaccinated && !pet.vaccinated) return false;
      if (neutered && !pet.neutered) return false;
      if (goodWithKids && !pet.goodWithKids) return false;
      if (goodWithDogs && !pet.goodWithDogs) return false;
      if (goodWithCats && !pet.goodWithCats) return false;

      if (locLower) {
        const matchesLoc =
          pet.city.toLowerCase().includes(locLower) ||
          pet.province.toLowerCase().includes(locLower);
        if (!matchesLoc) return false;
      }

      if (queryLower) {
        const haystack = [
          pet.name ?? "",
          pet.speciesOther ?? "",
          pet.breed ?? "",
          pet.city,
          pet.province,
          pet.description,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }

      return true;
    });
  }, [
    initialPets,
    species,
    q,
    location,
    size,
    age,
    sex,
    vaccinated,
    neutered,
    goodWithKids,
    goodWithDogs,
    goodWithCats,
    includeAdopted,
  ]);

  const activeExtraCount = [
    size,
    age,
    sex,
    vaccinated ? "1" : "",
    neutered ? "1" : "",
    goodWithKids ? "1" : "",
    goodWithDogs ? "1" : "",
    goodWithCats ? "1" : "",
    includeAdopted ? "1" : "",
  ].filter(Boolean).length;

  const hasAnyFilter = Boolean(
    species || q.trim() || location.trim() || activeExtraCount > 0
  );

  function clearAll() {
    setSpecies(undefined);
    setQ("");
    setLocation("");
    setSize("");
    setAge("");
    setSex("");
    setVaccinated(false);
    setNeutered(false);
    setGoodWithKids(false);
    setGoodWithDogs(false);
    setGoodWithCats(false);
    setIncludeAdopted(false);
  }

  return (
    <section id="catalogo" className="mt-8 space-y-5">
      {/* Selector instantáneo de especies con iconos 100% personalizados y grandes */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setSpecies(undefined)}
          className={`inline-flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
            !species
              ? "border-[#D96B43] bg-[#D96B43] text-white shadow-xs"
              : "border-[#E8DFD1] bg-white text-[#4A4037] hover:border-[#D96B43]/50 hover:bg-[#FFF9F4]"
          }`}
        >
          <SpeciesIcon className="h-7 w-7" />
          <span>Todos</span>
        </button>

        {SPECIES_OPTIONS.map((option) => {
          const isActive = species === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setSpecies(isActive ? undefined : option.value)}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? "border-[#D96B43] bg-[#D96B43] text-white shadow-xs"
                  : "border-[#E8DFD1] bg-white text-[#4A4037] hover:border-[#D96B43]/50 hover:bg-[#FFF9F4]"
              }`}
            >
              <SpeciesIcon species={option.value} className="h-7 w-7" />
              <span>{option.plural}</span>
            </button>
          );
        })}
      </div>

      {/* Buscador y filtros combinables instantáneos */}
      <div className="rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E70]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nombre, especie, raza o palabras clave..."
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] py-2.5 pl-10 pr-3 text-sm text-[#2B241D] placeholder:text-[#8C7E70] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="relative md:w-56">
            <IconLocation className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E70]" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ciudad o provincia"
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] py-2.5 pl-10 pr-3 text-sm text-[#2B241D] placeholder:text-[#8C7E70] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowMore((prev) => !prev)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer md:flex-none ${
                showMore || activeExtraCount > 0
                  ? "border-[#D96B43]/50 bg-[#FFF5EF] text-[#BF5832]"
                  : "border-[#E8DFD1] bg-[#FAF7F2] text-[#4A4037] hover:bg-[#EFE7DA]"
              }`}
            >
              <IconSliders className="h-4 w-4" />
              <span>Filtros</span>
              {activeExtraCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D96B43] px-1.5 text-xs font-bold text-white">
                  {activeExtraCount}
                </span>
              )}
            </button>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearAll}
                title="Limpiar filtros"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8DFD1] bg-white px-3 py-2.5 text-sm font-medium text-[#6E6256] transition-colors hover:bg-[#FAF7F2] hover:text-[#BF5832] cursor-pointer"
              >
                <IconReset className="h-4 w-4" />
                <span className="hidden sm:inline">Limpiar</span>
              </button>
            )}
          </div>
        </div>

        {showMore && (
          <div className="mt-4 space-y-4 border-t border-[#EFE7DA] pt-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1 text-xs font-semibold text-[#574C42]">
                <span>Tamaño</span>
                <select
                  value={size}
                  onChange={(e) => setSize((e.target.value as PetSize) || "")}
                  className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
                >
                  <option value="">Cualquier tamaño</option>
                  {(["SMALL", "MEDIUM", "LARGE"] as const).map((k) => (
                    <option key={k} value={k}>
                      {SIZE_LABEL[k]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#574C42]">
                <span>Edad</span>
                <select
                  value={age}
                  onChange={(e) => setAge((e.target.value as AgeCategory) || "")}
                  className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
                >
                  <option value="">Cualquier edad</option>
                  {(["BABY", "YOUNG", "ADULT", "SENIOR"] as const).map((k) => (
                    <option key={k} value={k}>
                      {AGE_LABEL[k]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#574C42]">
                <span>Sexo</span>
                <select
                  value={sex}
                  onChange={(e) => setSex((e.target.value as PetSex) || "")}
                  className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
                >
                  <option value="">Indistinto</option>
                  {(["MALE", "FEMALE"] as const).map((k) => (
                    <option key={k} value={k}>
                      {SEX_LABEL[k]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E6256]">
                <IconFilter className="h-3.5 w-3.5" />
                Salud y convivencia:
              </span>

              {[
                { label: "Vacunado", active: vaccinated, toggle: () => setVaccinated((v) => !v) },
                { label: "Castrado", active: neutered, toggle: () => setNeutered((v) => !v) },
                { label: "Apto niños", active: goodWithKids, toggle: () => setGoodWithKids((v) => !v) },
                { label: "Apto perros", active: goodWithDogs, toggle: () => setGoodWithDogs((v) => !v) },
                { label: "Apto gatos", active: goodWithCats, toggle: () => setGoodWithCats((v) => !v) },
                { label: "Ver adoptados", active: includeAdopted, toggle: () => setIncludeAdopted((v) => !v) },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.toggle}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    chip.active
                      ? "border-[#5E7A60] bg-[#5E7A60] text-white"
                      : "border-[#E8DFD1] bg-[#FAF7F2] text-[#4A4037] hover:border-[#5E7A60]/50"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contador de resultados */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#6E6256]">
          {filteredPets.length === 0
            ? "No encontramos animales con esos filtros"
            : filteredPets.length === 1
              ? "1 animal encontrado"
              : `${filteredPets.length} animales encontrados`}
        </p>
      </div>

      {/* Grilla de tarjetas */}
      {filteredPets.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8CBB8] bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-[#2B241D]">
            No hay coincidencias por ahora
          </p>
          <p className="mt-1 text-sm text-[#6E6256]">
            Probá quitar algún filtro o buscar en otra ciudad.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#D96B43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BF5832] cursor-pointer"
          >
            <IconReset className="h-4 w-4" />
            Ver todos los animales
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPets.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}
    </section>
  );
}
