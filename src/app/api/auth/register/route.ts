import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { normalizeWhatsAppPhone } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      whatsappPhone?: string;
      city?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";
    const whatsappPhone = body.whatsappPhone ? normalizeWhatsAppPhone(body.whatsappPhone) : null;
    const city = body.city?.trim() || null;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Ingresá un email válido." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con ese email." },
        { status: 409 }
      );
    }

    const displayName = name || email.split("@")[0];
    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: displayName,
        email,
        passwordHash,
        whatsappPhone: whatsappPhone || null,
        city,
        role: "USER",
      },
      select: { id: true, name: true, email: true, role: true },
    });

    await setSessionCookie(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Error en register:", err);
    return NextResponse.json(
      { error: "No pudimos crear la cuenta. Intentá nuevamente." },
      { status: 500 }
    );
  }
}
