import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ShelterProfileForm } from "@/components/ShelterProfileForm";
import { IconArrowLeft } from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mi Perfil de Refugio",
};

export default async function MiRefugioPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/ingresar?next=/mi-refugio");
  }
  if (user.role !== "SHELTER" && user.role !== "ADMIN") {
    redirect("/mis-publicaciones");
  }

  const profile = await prisma.shelterProfile.findUnique({
    where: { userId: user.id },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/mis-publicaciones"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] hover:text-[#D96B43]"
      >
        <IconArrowLeft className="h-4 w-4" />
        Volver a mis publicaciones
      </Link>

      <div className="mt-5 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-[#EFE7DA] pb-5">
          <h1 className="font-display text-2xl font-extrabold text-[#2B241D] sm:text-3xl">
            Mi Perfil de Refugio
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6256]">
            Personalizá tu ícono, banner de portada, Instagram y alias para donaciones voluntarias.
          </p>
        </div>

        <ShelterProfileForm
          initialProfile={{
            displayName: profile?.displayName ?? user.name,
            slug: profile?.slug ?? "",
            bio: profile?.bio ?? "",
            avatarUrl: profile?.avatarUrl ?? null,
            bannerUrl: profile?.bannerUrl ?? null,
            instagramHandle: profile?.instagramHandle ?? "",
            donationAlias: profile?.donationAlias ?? "",
            donationHolderName: profile?.donationHolderName ?? "",
            donationNote: profile?.donationNote ?? "",
            city: profile?.city ?? user.city ?? "",
            province: profile?.province ?? "",
          }}
        />
      </div>
    </div>
  );
}
