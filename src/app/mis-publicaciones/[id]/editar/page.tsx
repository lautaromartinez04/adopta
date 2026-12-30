import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PetForm } from "@/components/PetForm";
import { IconArrowLeft } from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editar publicación",
};

export default async function EditarPublicacionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/ingresar");
  }

  const { id } = await params;
  const pet = await prisma.petPost.findUnique({
    where: { id },
    include: { photos: { orderBy: { sortOrder: "asc" } } },
  });

  if (!pet) {
    notFound();
  }
  if (pet.authorId !== user.id && user.role !== "ADMIN") {
    redirect("/mis-publicaciones");
  }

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
            Editar publicación
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6256]">
            Podés modificar cualquier dato, cambiar la portada o actualizar las fotos (máximo 3).
          </p>
        </div>

        <PetForm
          mode="edit"
          initialData={{
            id: pet.id,
            slug: pet.slug,
            name: pet.name,
            species: pet.species,
            speciesOther: pet.speciesOther,
            status: pet.status,
            ageValue: pet.ageValue,
            ageUnit: pet.ageUnit,
            size: pet.size,
            sex: pet.sex,
            breed: pet.breed,
            city: pet.city,
            province: pet.province,
            description: pet.description,
            vaccinated: pet.vaccinated,
            neutered: pet.neutered,
            dewormed: pet.dewormed,
            goodWithKids: pet.goodWithKids,
            goodWithDogs: pet.goodWithDogs,
            goodWithCats: pet.goodWithCats,
            whatsappPhone: pet.whatsappPhone,
            photos: pet.photos.map((p) => p.url),
          }}
        />
      </div>
    </div>
  );
}
