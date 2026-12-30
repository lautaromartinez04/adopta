import Link from "next/link";
import { verifyRenewalActionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPetDisplayName } from "@/lib/constants";
import { IconCheck, IconHomeHeart } from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Renovar publicación",
};

export default async function RenovarPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const parsed = token ? verifyRenewalActionToken(token) : null;

  if (!parsed) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 text-center">
        <div className="rounded-3xl border border-[#E8DFD1] bg-white p-8 shadow-xs space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-[#2B241D]">
            Enlace inválido o vencido
          </h1>
          <p className="text-sm text-[#6E6256]">
            Podés gestionar tus publicaciones iniciando sesión en tu panel.
          </p>
          <Link
            href="/mis-publicaciones"
            className="inline-block rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white"
          >
            Ir a Mis Publicaciones
          </Link>
        </div>
      </div>
    );
  }

  const pet = await prisma.petPost.findUnique({
    where: { id: parsed.petPostId },
  });

  if (!pet) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 text-center">
        <div className="rounded-3xl border border-[#E8DFD1] bg-white p-8 shadow-xs space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-[#2B241D]">
            Esta publicación ya no existe
          </h1>
          <Link
            href="/"
            className="inline-block rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  const displayName = getPetDisplayName(pet.name, pet.species, pet.speciesOther);

  if (parsed.action === "adopted") {
    await prisma.petPost.update({
      where: { id: pet.id },
      data: {
        status: "ADOPTED",
        expiresAt: null,
      },
    });
  } else {
    await prisma.petPost.update({
      where: { id: pet.id },
      data: {
        renewedAt: new Date(),
        renewalReminderSentAt: null,
        expiresAt: null,
      },
    });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 text-center">
      <div className="rounded-3xl border border-[#E8DFD1] bg-white p-8 shadow-xs space-y-4">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5E7A60]/15 text-[#5E7A60]">
          {parsed.action === "adopted" ? (
            <IconHomeHeart className="h-6 w-6" />
          ) : (
            <IconCheck className="h-6 w-6" />
          )}
        </span>

        <h1 className="font-display text-2xl font-extrabold text-[#2B241D]">
          {parsed.action === "adopted"
            ? `¡Qué alegría! ${displayName} figura como adoptado`
            : `¡Listo! Renovamos a ${displayName} por 1 mes más`}
        </h1>

        <p className="text-sm text-[#6E6256]">
          {parsed.action === "adopted"
            ? "Gracias por avisar y por ayudar a que encuentre una familia responsable."
            : "La publicación seguirá activa en Adoptá y en 1 mes te volveremos a consultar."}
        </p>

        <Link
          href={`/animales/${pet.slug}`}
          className="inline-block rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#BF5832]"
        >
          Ver publicación
        </Link>
      </div>
    </div>
  );
}
