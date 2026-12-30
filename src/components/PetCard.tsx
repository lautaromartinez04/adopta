import Link from "next/link";
import {
  AGE_LABEL,
  SIZE_LABEL,
  STATUS_META,
  getPetDisplayName,
  getSpeciesDisplay,
} from "@/lib/constants";
import type { PetWithRelations } from "@/lib/sample-data";
import {
  IconLocation,
  IconShieldHeart,
  SpeciesIcon,
} from "@/components/icons/AdoptaIcons";

interface PetCardProps {
  pet: PetWithRelations;
}

export function PetCard({ pet }: PetCardProps) {
  const displayName = getPetDisplayName(pet.name, pet.species, pet.speciesOther);
  const speciesLabel = getSpeciesDisplay(pet.species, pet.speciesOther);
  const statusMeta = STATUS_META[pet.status];
  const coverPhoto = pet.photos[0]?.url;

  return (
    <Link
      href={`/animales/${pet.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D96B43]/50 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE7DA]">
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt={displayName}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-[#8C7E70]">
            Sin foto
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2B241D]/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <SpeciesIcon species={pet.species} className="h-3.5 w-3.5" />
            {speciesLabel}
          </span>
        </div>

        <div className="absolute right-3 top-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border bg-white/95 px-2.5 py-1 text-xs font-semibold backdrop-blur-xs ${statusMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#2B241D] transition-colors group-hover:text-[#D96B43]">
            {displayName}
          </h2>
          {pet.size !== "NA" && (
            <span className="shrink-0 rounded-lg border border-[#E8DFD1] bg-[#FAF7F2] px-2 py-0.5 text-xs font-medium text-[#6E6256]">
              {SIZE_LABEL[pet.size]}
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-[#6E6256]">
          {pet.ageText ? `${pet.ageText} · ` : ""}
          {AGE_LABEL[pet.ageCategory]}
          {pet.breed ? ` · ${pet.breed}` : ""}
        </p>

        <p className="mt-2 line-clamp-2 text-sm text-[#574C42]">{pet.description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F4EFE6] pt-4">
          <span className="inline-flex items-center gap-1 truncate text-xs font-medium text-[#6E6256]">
            <IconLocation className="h-3.5 w-3.5 shrink-0 text-[#D96B43]" />
            <span className="truncate">
              {pet.city}, {pet.province}
            </span>
          </span>

          {(pet.vaccinated || pet.neutered) && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#5E7A60]">
              <IconShieldHeart className="h-3.5 w-3.5" />
              {pet.vaccinated && pet.neutered
                ? "Vac. y Castr."
                : pet.vaccinated
                  ? "Vacunado"
                  : "Castrado"}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
