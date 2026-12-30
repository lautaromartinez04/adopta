import { NextResponse } from "next/server";
import type { AgeUnit, PetSex, PetSize, PetStatus, Species } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeAgeFields } from "@/lib/age";
import { MAX_PHOTOS_PER_PET, normalizeWhatsAppPhone } from "@/lib/constants";
import { deleteLocalUploadIfOwned } from "@/lib/uploads";

const VALID_SPECIES: Species[] = ["DOG", "CAT", "RABBIT", "BIRD", "OTHER"];
const VALID_SIZES: PetSize[] = ["SMALL", "MEDIUM", "LARGE", "NA"];
const VALID_SEXES: PetSex[] = ["MALE", "FEMALE", "UNKNOWN"];
const VALID_STATUSES: PetStatus[] = ["AVAILABLE", "IN_PROCESS", "ADOPTED"];
const VALID_AGE_UNITS: AgeUnit[] = ["MONTHS", "YEARS", "UNKNOWN"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.petPost.findUnique({
    where: { id },
    include: { photos: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Publicación no encontrada." }, { status: 404 });
  }
  if (existing.authorId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json({ error: "No tenés permiso para editar esta publicación." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      action?: "status" | "renew" | "edit";
      status?: PetStatus;
      name?: string;
      species?: Species;
      speciesOther?: string;
      ageValue?: number | null;
      ageUnit?: AgeUnit;
      size?: PetSize;
      sex?: PetSex;
      breed?: string;
      city?: string;
      province?: string;
      description?: string;
      vaccinated?: boolean;
      neutered?: boolean;
      dewormed?: boolean;
      goodWithKids?: boolean;
      goodWithDogs?: boolean;
      goodWithCats?: boolean;
      whatsappPhone?: string;
      photos?: string[];
    };

    // Cambio rápido de estado
    if (body.action === "status") {
      if (!body.status || !VALID_STATUSES.includes(body.status)) {
        return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
      }
      const updated = await prisma.petPost.update({
        where: { id },
        data: { status: body.status },
        select: { id: true, status: true },
      });
      return NextResponse.json({ post: updated });
    }

    // Renovación manual (+1 mes)
    if (body.action === "renew") {
      const updated = await prisma.petPost.update({
        where: { id },
        data: {
          renewedAt: new Date(),
          renewalReminderSentAt: null,
          expiresAt: null,
        },
        select: { id: true, renewedAt: true },
      });
      return NextResponse.json({ post: updated });
    }

    // Edición completa
    if (!body.species || !VALID_SPECIES.includes(body.species)) {
      return NextResponse.json({ error: "Seleccioná una especie válida." }, { status: 400 });
    }

    const photos = Array.isArray(body.photos)
      ? body.photos.filter((u): u is string => typeof u === "string" && u.trim().length > 0)
      : [];

    if (photos.length === 0 || photos.length > MAX_PHOTOS_PER_PET) {
      return NextResponse.json(
        { error: `La publicación debe tener entre 1 y ${MAX_PHOTOS_PER_PET} fotos.` },
        { status: 400 }
      );
    }

    const city = body.city?.trim() || "";
    const province = body.province?.trim() || "";
    const description = body.description?.trim() || "";
    const whatsappPhone = normalizeWhatsAppPhone(body.whatsappPhone || "");

    if (!city || !province || description.length < 15 || whatsappPhone.length < 8) {
      return NextResponse.json(
        { error: "Revisá ciudad, provincia, descripción y WhatsApp." },
        { status: 400 }
      );
    }

    const ageUnit: AgeUnit =
      body.ageUnit && VALID_AGE_UNITS.includes(body.ageUnit) ? body.ageUnit : "UNKNOWN";
    const age = computeAgeFields({ ageValue: body.ageValue, ageUnit });

    const size: PetSize = body.size && VALID_SIZES.includes(body.size) ? body.size : "NA";
    const sex: PetSex = body.sex && VALID_SEXES.includes(body.sex) ? body.sex : "UNKNOWN";
    const status: PetStatus =
      body.status && VALID_STATUSES.includes(body.status) ? body.status : existing.status;

    const removedUrls = existing.photos
      .map((p) => p.url)
      .filter((oldUrl) => !photos.includes(oldUrl));

    const updated = await prisma.$transaction(async (tx) => {
      await tx.petPhoto.deleteMany({ where: { petPostId: id } });
      return tx.petPost.update({
        where: { id },
        data: {
          name: body.name?.trim() || null,
          species: body.species,
          speciesOther:
            body.species === "OTHER" && body.speciesOther?.trim()
              ? body.speciesOther.trim()
              : null,
          status,
          ageCategory: age.ageCategory,
          ageValue: age.ageValue,
          ageUnit: age.ageUnit,
          ageText: age.ageText,
          size,
          sex,
          breed: body.breed?.trim() || null,
          city,
          province,
          description,
          vaccinated: Boolean(body.vaccinated),
          neutered: Boolean(body.neutered),
          dewormed: Boolean(body.dewormed),
          goodWithKids: Boolean(body.goodWithKids),
          goodWithDogs: Boolean(body.goodWithDogs),
          goodWithCats: Boolean(body.goodWithCats),
          whatsappPhone,
          photos: {
            create: photos.slice(0, MAX_PHOTOS_PER_PET).map((url, index) => ({
              url,
              sortOrder: index,
            })),
          },
        },
        select: { id: true, slug: true },
      });
    });

    await Promise.all(removedUrls.map((url) => deleteLocalUploadIfOwned(url)));

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error("Error editando publicación:", err);
    return NextResponse.json({ error: "No pudimos guardar los cambios." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.petPost.findUnique({
    where: { id },
    include: { photos: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Publicación no encontrada." }, { status: 404 });
  }
  if (existing.authorId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "No tenés permiso para eliminar esta publicación." },
      { status: 403 }
    );
  }

  await prisma.petPost.delete({ where: { id } });
  await Promise.all(existing.photos.map((p) => deleteLocalUploadIfOwned(p.url)));

  return NextResponse.json({ ok: true });
}
