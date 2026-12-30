import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PetCard } from "@/components/PetCard";
import { CopyAliasButton } from "@/components/CopyAliasButton";
import {
  IconArrowLeft,
  IconHeartWarm,
  IconHomeHeart,
  IconLocation,
  IconShieldHeart,
} from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

interface ShelterPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ShelterPageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await prisma.shelterProfile.findUnique({
    where: { slug },
    select: { displayName: true, bio: true, city: true, avatarUrl: true, verified: true },
  });

  if (!profile || !profile.verified) {
    return { title: "Refugio no encontrado" };
  }

  return {
    title: profile.displayName,
    description:
      profile.bio ||
      `Animales en adopción gratuita de ${profile.displayName}${profile.city ? ` en ${profile.city}` : ""} en Adoptá.`,
    openGraph: {
      title: `${profile.displayName} | Adoptá`,
      description: profile.bio || `Animales en adopción gratuita de ${profile.displayName}.`,
      ...(profile.avatarUrl ? { images: [{ url: profile.avatarUrl }] } : {}),
    },
  };
}

export default async function ShelterPublicPage({ params }: ShelterPageProps) {
  const { slug } = await params;
  const [profile, currentUser] = await Promise.all([
    prisma.shelterProfile.findUnique({
      where: { slug },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            city: true,
            role: true,
            posts: {
              include: {
                author: { select: { id: true, name: true, city: true } },
                photos: { orderBy: { sortOrder: "asc" }, take: 3 },
              },
              orderBy: [{ status: "asc" }, { createdAt: "desc" }],
            },
          },
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!profile || (!profile.verified && currentUser?.id !== profile.userId && currentUser?.role !== "ADMIN")) {
    notFound();
  }

  const isOwner = currentUser?.id === profile.userId;
  const activePosts = profile.user.posts.filter((p) => p.status !== "ADOPTED");
  const adoptedPosts = profile.user.posts.filter((p) => p.status === "ADOPTED");

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] hover:text-[#D96B43]"
        >
          <IconArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        {isOwner && (
          <Link
            href="/mi-refugio"
            className="rounded-xl border border-[#D96B43]/40 bg-[#FFF5EF] px-4 py-2 text-xs font-bold text-[#BF5832] hover:bg-[#FDECE2]"
          >
            Editar mi perfil de refugio
          </Link>
        )}
      </div>

      {/* Tarjeta de cabecera con Banner + Avatar */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-[#E8DFD1] bg-white shadow-xs">
        <div className="relative h-44 w-full bg-gradient-to-r from-[#E67D55] via-[#D96B43] to-[#C4512A] sm:h-56">
          {profile.bannerUrl && (
            <img
              src={profile.bannerUrl}
              alt={`Portada de ${profile.displayName}`}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-[#FAF7F2] shadow-md sm:h-28 sm:w-28">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#D96B43]">
                    <IconHomeHeart className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div className="pb-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#5E7A60]/12 px-2.5 py-0.5 text-xs font-bold text-[#3F5941]">
                  <IconShieldHeart className="h-3.5 w-3.5" />
                  Refugio / Rescatista verificado
                </span>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-[#2B241D] sm:text-3xl">
                  {profile.displayName}
                </h1>
              </div>
            </div>

            {profile.instagramHandle && (
              <a
                href={`https://instagram.com/${profile.instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-4 py-2.5 text-sm font-bold text-[#2B241D] transition-colors hover:border-[#D96B43]/50 hover:bg-[#FFF8F3]"
              >
                <span>Instagram @{profile.instagramHandle}</span>
              </a>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              {(profile.city || profile.province) && (
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6256]">
                  <IconLocation className="h-4 w-4 text-[#D96B43]" />
                  {[profile.city, profile.province].filter(Boolean).join(", ")}
                </p>
              )}
              {profile.bio && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#4A4037]">
                  {profile.bio}
                </p>
              )}
            </div>

            {/* Tarjeta de Donaciones Voluntarias */}
            {profile.donationAlias && (
              <div className="rounded-2xl border border-[#D96B43]/30 bg-[#FFF8F3] p-4 lg:col-span-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9E4222]">
                  <IconHeartWarm className="h-4 w-4" />
                  Donaciones voluntarias al refugio
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#8C7E70]">Alias / CBU / CVU</p>
                    <p className="truncate font-mono text-sm font-bold text-[#2B241D]">
                      {profile.donationAlias}
                    </p>
                  </div>
                  <CopyAliasButton alias={profile.donationAlias} />
                </div>
                {profile.donationHolderName && (
                  <p className="mt-2 text-xs text-[#574C42]">
                    Titular: <strong>{profile.donationHolderName}</strong>
                  </p>
                )}
                {profile.donationNote && (
                  <p className="mt-1 text-xs text-[#6E6256]">{profile.donationNote}</p>
                )}
                <p className="mt-2.5 text-[11px] text-[#8C7E70]">
                  Colaborar es 100% voluntario para ayudar con alimento y veterinaria. Las
                  adopciones siempre son gratuitas.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Animales en adopción de este refugio */}
      <section className="mt-8 space-y-5">
        <h2 className="font-display text-xl font-extrabold text-[#2B241D]">
          En adopción ({activePosts.length})
        </h2>

        {activePosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D8CBB8] bg-white p-10 text-center text-sm text-[#6E6256]">
            Este refugio no tiene publicaciones activas en este momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activePosts.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        )}
      </section>

      {adoptedPosts.length > 0 && (
        <section className="mt-10 space-y-5">
          <h2 className="font-display text-xl font-extrabold text-[#574C42]">
            Ya adoptados ({adoptedPosts.length})
          </h2>
          <div className="grid grid-cols-1 gap-5 opacity-90 sm:grid-cols-2 lg:grid-cols-3">
            {adoptedPosts.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
