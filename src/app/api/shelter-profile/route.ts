import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteLocalUploadIfOwned } from "@/lib/uploads";

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  if (user.role !== "SHELTER" && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Tu cuenta no tiene el perfil de Refugio habilitado." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      displayName?: string;
      slug?: string;
      bio?: string;
      avatarUrl?: string | null;
      bannerUrl?: string | null;
      instagramHandle?: string;
      donationAlias?: string;
      donationHolderName?: string;
      donationNote?: string;
      city?: string;
      province?: string;
    };

    const displayName = body.displayName?.trim() || "";
    if (displayName.length < 2) {
      return NextResponse.json(
        { error: "Ingresá el nombre del refugio o página." },
        { status: 400 }
      );
    }

    const existing = await prisma.shelterProfile.findUnique({
      where: { userId: user.id },
    });

    const requestedSlug = slugify(body.slug?.trim() || displayName) || "refugio";
    if (!existing || requestedSlug !== existing.slug) {
      const collision = await prisma.shelterProfile.findUnique({
        where: { slug: requestedSlug },
      });
      if (collision && collision.userId !== user.id) {
        return NextResponse.json(
          { error: "Esa dirección de perfil ya está en uso. Elegí otra." },
          { status: 409 }
        );
      }
    }

    const instagramHandle = body.instagramHandle
      ? body.instagramHandle
          .trim()
          .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
          .replace(/^@/, "")
          .replace(/\/+$/, "")
      : null;

    const nextAvatar = body.avatarUrl?.trim() || null;
    const nextBanner = body.bannerUrl?.trim() || null;

    const oldFilesToClean: string[] = [];
    if (existing?.avatarUrl && existing.avatarUrl !== nextAvatar) {
      oldFilesToClean.push(existing.avatarUrl);
    }
    if (existing?.bannerUrl && existing.bannerUrl !== nextBanner) {
      oldFilesToClean.push(existing.bannerUrl);
    }

    const profile = await prisma.shelterProfile.upsert({
      where: { userId: user.id },
      update: {
        displayName,
        slug: requestedSlug,
        bio: body.bio?.trim() || null,
        avatarUrl: nextAvatar,
        bannerUrl: nextBanner,
        instagramHandle: instagramHandle || null,
        donationAlias: body.donationAlias?.trim() || null,
        donationHolderName: body.donationHolderName?.trim() || null,
        donationNote: body.donationNote?.trim() || null,
        city: body.city?.trim() || null,
        province: body.province?.trim() || null,
      },
      create: {
        userId: user.id,
        displayName,
        slug: requestedSlug,
        bio: body.bio?.trim() || null,
        avatarUrl: nextAvatar,
        bannerUrl: nextBanner,
        instagramHandle: instagramHandle || null,
        donationAlias: body.donationAlias?.trim() || null,
        donationHolderName: body.donationHolderName?.trim() || null,
        donationNote: body.donationNote?.trim() || null,
        city: body.city?.trim() || null,
        province: body.province?.trim() || null,
        verified: true,
      },
    });

    await Promise.all(oldFilesToClean.map((u) => deleteLocalUploadIfOwned(u)));

    return NextResponse.json({ profile });
  } catch (err) {
    console.error("Error guardando perfil de refugio:", err);
    return NextResponse.json(
      { error: "No pudimos guardar tu perfil de refugio." },
      { status: 500 }
    );
  }
}
