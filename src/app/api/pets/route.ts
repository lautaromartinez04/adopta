import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { AgeUnit, PetSex, PetSize, Species } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeAgeFields } from "@/lib/age";
import { MAX_PHOTOS_PER_PET, normalizeWhatsAppPhone, SPECIES_LABEL } from "@/lib/constants";

const VALID_SPECIES: Species[] = ["DOG", "CAT", "RABBIT", "BIRD", "OTHER"];
const VALID_SIZES: PetSize[] = ["SMALL", "MEDIUM", "LARGE", "NA"];
const VALID_SEXES: PetSex[] = ["MALE", "FEMALE", "UNKNOWN"];
const VALID_AGE_UNITS: AgeUnit[] = ["MONTHS", "YEARS", "UNKNOWN"];

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Tenés que iniciar sesión para publicar un animal." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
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
      acceptedRules?: boolean;
    };

    if (!body.acceptedRules) {
      return NextResponse.json(
        {
          error:
            "Debés confirmar que la adopción es 100% gratuita y aceptar el aviso de responsabilidad.",
        },
        { status: 400 }
      );
    }

    if (!body.species || !VALID_SPECIES.includes(body.species)) {
      return NextResponse.json({ error: "Seleccioná una especie válida." }, { status: 400 });
    }

    const photos = Array.isArray(body.photos)
      ? body.photos.filter((u): u is string => typeof u === "string" && u.trim().length > 0)
      : [];

    if (photos.length === 0) {
      return NextResponse.json({ error: "Subí al menos 1 foto del animal." }, { status: 400 });
    }
    if (photos.length > MAX_PHOTOS_PER_PET) {
      return NextResponse.json(
        { error: `Podés subir un máximo de ${MAX_PHOTOS_PER_PET} fotos por animal.` },
        { status: 400 }
      );
    }

    const city = body.city?.trim() || "";
    const province = body.province?.trim() || "";
    const description = body.description?.trim() || "";
    const whatsappPhone = normalizeWhatsAppPhone(body.whatsappPhone || "");

    if (!city || !province) {
      return NextResponse.json(
        { error: "Indicá la ciudad y la provincia aproximada." },
        { status: 400 }
      );
    }
    if (description.length < 15) {
      return NextResponse.json(
        { error: "Contá un poco más sobre el animal (al menos 15 caracteres)." },
        { status: 400 }
      );
    }
    if (whatsappPhone.length < 8) {
      return NextResponse.json(
        { error: "Ingresá un número de WhatsApp válido (con código de área)." },
        { status: 400 }
      );
    }

    const ageUnit: AgeUnit =
      body.ageUnit && VALID_AGE_UNITS.includes(body.ageUnit) ? body.ageUnit : "UNKNOWN";
    const age = computeAgeFields({ ageValue: body.ageValue, ageUnit });

    const size: PetSize = body.size && VALID_SIZES.includes(body.size) ? body.size : "NA";
    const sex: PetSex = body.sex && VALID_SEXES.includes(body.sex) ? body.sex : "UNKNOWN";

    const petName = body.name?.trim() || null;
    const speciesOther =
      body.species === "OTHER" && body.speciesOther?.trim() ? body.speciesOther.trim() : null;

    const slugBase = slugify(
      `${petName || speciesOther || SPECIES_LABEL[body.species]}-${city}`
    );
    const slug = `${slugBase || "animal"}-${crypto.randomBytes(3).toString("hex")}`;

    const post = await prisma.petPost.create({
      data: {
        slug,
        authorId: user.id,
        name: petName,
        species: body.species,
        speciesOther,
        status: "AVAILABLE",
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

    // Si el usuario no tenía WhatsApp guardado en su perfil, lo guardamos para la próxima
    if (!user.whatsappPhone) {
      await prisma.user.update({
        where: { id: user.id },
        data: { whatsappPhone },
      });
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("Error creando publicación:", err);
    return NextResponse.json(
      { error: "No pudimos crear la publicación. Intentá nuevamente." },
      { status: 500 }
    );
  }
}
