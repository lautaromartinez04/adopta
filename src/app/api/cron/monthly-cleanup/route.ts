import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRenewalActionToken } from "@/lib/auth";
import { sendRenewalReminderEmail } from "@/lib/mail";
import { SPECIES_OPTIONS } from "@/lib/constants";
import { deleteLocalUploadIfOwned } from "@/lib/uploads";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "").trim();
    if (token !== secret) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }
  }

  const now = new Date();
  const oneMonthAgo = new Date(now.getTime() - THIRTY_DAYS_MS);
  const oneMonthFromNow = new Date(now.getTime() + THIRTY_DAYS_MS);
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );

  // 1. Enviar aviso a publicaciones activas con >= 30 días sin renovar y sin aviso enviado
  const toRemind = await prisma.petPost.findMany({
    where: {
      status: { in: ["AVAILABLE", "IN_PROCESS"] },
      renewedAt: { lte: oneMonthAgo },
      renewalReminderSentAt: null,
    },
    include: {
      author: { select: { name: true, email: true } },
    },
  });

  let remindedCount = 0;
  for (const pet of toRemind) {
    const speciesWord =
      pet.species === "OTHER" && pet.speciesOther?.trim()
        ? pet.speciesOther.trim().toLowerCase()
        : SPECIES_OPTIONS.find((s) => s.value === pet.species)?.singularLower ?? "animal";

    const animalQuestionLabel = pet.name?.trim()
      ? pet.name.trim()
      : `este ${speciesWord}`;

    const renewToken = createRenewalActionToken(pet.id, "renew");
    const adoptedToken = createRenewalActionToken(pet.id, "adopted");

    await sendRenewalReminderEmail({
      to: pet.author.email,
      authorName: pet.author.name,
      animalQuestionLabel,
      renewUrl: `${baseUrl}/renovar?token=${renewToken}`,
      adoptedUrl: `${baseUrl}/renovar?token=${adoptedToken}`,
    });

    await prisma.petPost.update({
      where: { id: pet.id },
      data: {
        renewalReminderSentAt: now,
        expiresAt: oneMonthFromNow,
      },
    });
    remindedCount++;
  }

  // 2. Eliminar publicaciones vencidas (1 mes después del aviso sin renovar) + sus fotos en disco
  const toDelete = await prisma.petPost.findMany({
    where: {
      status: { in: ["AVAILABLE", "IN_PROCESS"] },
      expiresAt: { lte: now },
    },
    include: { photos: true },
  });

  let deletedCount = 0;
  for (const pet of toDelete) {
    await prisma.petPost.delete({ where: { id: pet.id } });
    await Promise.all(pet.photos.map((p) => deleteLocalUploadIfOwned(p.url)));
    deletedCount++;
  }

  return NextResponse.json({
    ok: true,
    remindedCount,
    deletedCount,
    checkedAt: now.toISOString(),
  });
}
