import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_REASONS = [
  "Intento de venta / pedido de dinero",
  "Datos falsos o engañosos",
  "Spam o contenido inapropiado",
  "El animal ya fue adoptado",
  "Otro motivo",
];

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = (await request.json()) as {
      petPostId?: string;
      reason?: string;
      details?: string;
    };

    const petPostId = body.petPostId?.trim() || "";
    const reason = body.reason?.trim() || "";
    const details = body.details?.trim() || null;

    if (!petPostId || !reason || !ALLOWED_REASONS.includes(reason)) {
      return NextResponse.json({ error: "Seleccioná un motivo válido." }, { status: 400 });
    }

    const postExists = await prisma.petPost.findUnique({
      where: { id: petPostId },
      select: { id: true },
    });
    if (!postExists) {
      return NextResponse.json({ error: "Publicación no encontrada." }, { status: 404 });
    }

    await prisma.report.create({
      data: {
        petPostId,
        reporterId: user?.id ?? null,
        reason,
        details: details ? details.slice(0, 500) : null,
        status: "OPEN",
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("Error creando reporte:", err);
    return NextResponse.json({ error: "No pudimos enviar el reporte." }, { status: 500 });
  }
}
