import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteLocalUploadIfOwned } from "@/lib/uploads";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    action?: "dismiss" | "review" | "delete_post";
  };

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      petPost: {
        include: { photos: true },
      },
    },
  });

  if (!report) {
    return NextResponse.json({ error: "Reporte no encontrado." }, { status: 404 });
  }

  if (body.action === "delete_post") {
    const photos = report.petPost.photos;
    await prisma.petPost.delete({ where: { id: report.petPostId } });
    await Promise.all(photos.map((p) => deleteLocalUploadIfOwned(p.url)));
    return NextResponse.json({ deletedPost: true });
  }

  const nextStatus = body.action === "dismiss" ? "DISMISSED" : "REVIEWED";
  await prisma.report.update({
    where: { id },
    data: { status: nextStatus },
  });

  return NextResponse.json({ status: nextStatus });
}
