import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, hashResetToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      token?: string;
      password?: string;
    };

    const rawToken = body.token?.trim() || "";
    const password = body.password || "";

    if (!rawToken) {
      return NextResponse.json({ error: "Enlace inválido o incompleto." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "La nueva contraseña debe tener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    const tokenHash = hashResetToken(rawToken);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "El enlace venció o ya fue utilizado. Solicitá uno nuevo." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Error en reset-password:", err);
    return NextResponse.json(
      { error: "No pudimos actualizar tu contraseña." },
      { status: 500 }
    );
  }
}
