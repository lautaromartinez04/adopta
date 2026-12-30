import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPetBySlug } from "@/lib/pets";
import {
  AGE_LABEL,
  SEX_LABEL,
  SIZE_LABEL,
  STATUS_META,
  buildWhatsAppUrl,
  getPetDisplayName,
  getSpeciesDisplay,
} from "@/lib/constants";
import { PhotoGallery } from "@/components/PhotoGallery";
import { ShareButton } from "@/components/ShareButton";
import { ReportPostButton } from "@/components/ReportPostButton";
import {
  IconAlert,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconHomeHeart,
  IconLocation,
  IconShieldHeart,
  IconUser,
  IconWhatsApp,
  SpeciesIcon,
} from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

interface PetDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PetDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { pet } = await getPetBySlug(slug);

  if (!pet) {
    return { title: "Publicación no encontrada" };
  }

  const displayName = getPetDisplayName(pet.name, pet.species, pet.speciesOther);
  const speciesLabel = getSpeciesDisplay(pet.species, pet.speciesOther);
  const title = `${displayName} (${speciesLabel}) en ${pet.city}`;
  const description = `${pet.ageText ? `${pet.ageText} · ` : ""}${AGE_LABEL[pet.ageCategory]} · ${pet.city}, ${pet.province}. Adopción 100% gratuita en Adoptá.`;
  const ogImage = pet.photos[0]?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function PetDetailPage({ params }: PetDetailPageProps) {
  const { slug } = await params;
  const { pet } = await getPetBySlug(slug);

  if (!pet) {
    notFound();
  }

  const displayName = getPetDisplayName(pet.name, pet.species, pet.speciesOther);
  const speciesLabel = getSpeciesDisplay(pet.species, pet.speciesOther);
  const statusMeta = STATUS_META[pet.status];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const postUrl = `${baseUrl.replace(/\/$/, "")}/animales/${pet.slug}`;

  const whatsappUrl = buildWhatsAppUrl({
    phone: pet.whatsappPhone,
    authorName: pet.author.name,
    petName: pet.name,
    species: pet.species,
    speciesOther: pet.speciesOther,
    postUrl,
  });

  const healthChips = [
    pet.vaccinated && "Vacunado",
    pet.neutered && "Castrado",
    pet.dewormed && "Desparasitado",
  ].filter(Boolean) as string[];

  const compatibilityChips = [
    pet.goodWithKids && "Apto niños",
    pet.goodWithDogs && "Apto perros",
    pet.goodWithCats && "Apto gatos",
  ].filter(Boolean) as string[];

  const publishedDate = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(pet.createdAt));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] transition-colors hover:text-[#D96B43]"
      >
        <IconArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Columna izquierda: galería + historia */}
        <div className="space-y-6 lg:col-span-7">
          <PhotoGallery photos={pet.photos} alt={displayName} />

          <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#2B241D]">Sobre {displayName}</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#4A4037]">
              {pet.description}
            </p>
          </div>

          {(healthChips.length > 0 || compatibilityChips.length > 0) && (
            <div className="space-y-4 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
              {healthChips.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E6256]">
                    Salud
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {healthChips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#5E7A60]/30 bg-[#5E7A60]/10 px-3 py-1 text-xs font-semibold text-[#3F5941]"
                      >
                        <IconCheck className="h-3.5 w-3.5" />
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {compatibilityChips.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E6256]">
                    Convivencia
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {compatibilityChips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#4A4037]"
                      >
                        <IconCheck className="h-3.5 w-3.5 text-[#D96B43]" />
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Columna derecha: resumen + WhatsApp + aviso */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-5 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#4A4037]">
                <SpeciesIcon species={pet.species} className="h-3.5 w-3.5 text-[#D96B43]" />
                {speciesLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#5E7A60]/10 px-3 py-1 text-xs font-semibold text-[#3F5941]">
                <IconShieldHeart className="h-3.5 w-3.5" />
                Adopción gratuita
              </span>
            </div>

            <div>
              <h1 className="font-display text-3xl font-extrabold text-[#2B241D]">
                {displayName}
              </h1>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6256]">
                <IconLocation className="h-4 w-4 text-[#D96B43]" />
                {pet.city}, {pet.province}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EFE7DA] bg-[#FAF7F2] p-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#8C7E70]">Edad</dt>
                <dd className="font-semibold text-[#2B241D]">
                  {pet.ageText || AGE_LABEL[pet.ageCategory]}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#8C7E70]">Tamaño</dt>
                <dd className="font-semibold text-[#2B241D]">{SIZE_LABEL[pet.size]}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#8C7E70]">Sexo</dt>
                <dd className="font-semibold text-[#2B241D]">{SEX_LABEL[pet.sex]}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#8C7E70]">Raza</dt>
                <dd className="font-semibold text-[#2B241D]">{pet.breed || "Sin especificar"}</dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              {pet.status !== "ADOPTED" ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#1E9E52]"
                >
                  <IconWhatsApp className="h-5 w-5" />
                  Contactar por WhatsApp
                </a>
              ) : (
                <div className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E8DFD1] bg-[#FAF7F2] p-3.5 text-sm font-semibold text-[#574C42]">
                  <IconHomeHeart className="h-5 w-5 text-[#5E7A60]" />
                  <span>¡Este animal ya encontró su hogar!</span>
                </div>
              )}

              <ShareButton
                title={`${displayName} en Adoptá`}
                text={`Mirá a ${displayName} (${speciesLabel}) en adopción gratuita en ${pet.city}`}
                url={postUrl}
              />

              <ReportPostButton petPostId={pet.id} />
            </div>

            {pet.author.shelterProfile?.verified && (
              <Link
                href={`/refugios/${pet.author.shelterProfile.slug}`}
                className="flex items-center gap-3 rounded-2xl border border-[#5E7A60]/30 bg-[#5E7A60]/8 p-3.5 transition-colors hover:bg-[#5E7A60]/15"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white border border-[#E8DFD1]">
                  {pet.author.shelterProfile.avatarUrl ? (
                    <img
                      src={pet.author.shelterProfile.avatarUrl}
                      alt={pet.author.shelterProfile.displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <IconHomeHeart className="h-5 w-5 text-[#5E7A60]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#3F5941]">
                    Refugio verificado
                  </p>
                  <p className="truncate font-display text-sm font-bold text-[#2B241D]">
                    {pet.author.shelterProfile.displayName}
                  </p>
                  <p className="text-xs text-[#6E6256]">
                    Ver más animales y donaciones voluntarias →
                  </p>
                </div>
              </Link>
            )}

            <div className="space-y-1.5 border-t border-[#EFE7DA] pt-4 text-xs text-[#6E6256]">
              <p className="inline-flex items-center gap-1.5">
                <IconUser className="h-3.5 w-3.5 text-[#8C7E70]" />
                Publicado por <strong className="text-[#2B241D]">{pet.author.name}</strong>
              </p>
              <p className="inline-flex items-center gap-1.5">
                <IconCalendar className="h-3.5 w-3.5 text-[#8C7E70]" />
                Publicado el {publishedDate}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D96B43]/30 bg-[#FFF8F3] p-4 text-xs leading-relaxed text-[#574C42]">
            <p className="inline-flex items-center gap-1.5 font-bold text-[#9E4222]">
              <IconAlert className="h-4 w-4 shrink-0" />
              Recordatorio importante
            </p>
            <p className="mt-1">
              Adoptá es <strong>solo un medio de comunicación</strong> y las adopciones son{" "}
              <strong>100% gratuitas</strong>. Si alguien te pide dinero por un animal, no pagues y
              reportá la publicación. La responsabilidad de verificar que el animal vaya a una
              familia responsable corresponde a quien lo da en adopción.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
