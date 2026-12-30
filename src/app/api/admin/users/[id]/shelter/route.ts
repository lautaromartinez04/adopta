import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { enable?: boolean };
  const enable = Boolean(body.enable);

  const target = await prisma.user.findUnique({
    where: { id },
    include: { shelterProfile: true },
  });

  if (!target) {
    return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
  }
  if (target.role === "ADMIN") {
    return NextResponse.json(
      { error: "No se puede cambiar el rol de una cuenta ADMIN desde aquí." },
      { status: 400 }
    );
  }

  if (enable) {
    let profile = target.shelterProfile;
    if (!profile) {
      const baseSlug = slugify(target.name) || "refugio";
      const existingSlug = await prisma.shelterProfile.findUnique({ where: { slug: baseSlug } });
      const slug = existingSlug
        ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
        : baseSlug;

      profile = await prisma.shelterProfile.create({
        data: {
          userId: target.id,
          slug,
          displayName: target.name,
          city: target.city,
          verified: true,
        },
      });
    } else if (!profile.verified) {
      profile = await prisma.shelterProfile.update({
        where: { id: profile.id },
        data: { verified: true },
      });
    }

    await prisma.user.update({
      where: { id: target.id },
      data: { role: "SHELTER" },
    });

    return NextResponse.json({
      role: "SHELTER",
      shelterSlug: profile.slug,
    });
  } else {
    await prisma.user.update({
      where: { id: target.id },
      data: { role: "USER" },
    });
    if (target.shelterProfile) {
      await prisma.shelterProfile.update({
        where: { id: target.shelterProfile.id },
        data: { verified: false },
      });
    }
    return NextResponse.json({ role: "USER", shelterSlug: null });
  }
}
