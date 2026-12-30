import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeWhatsAppPhone } from "@/lib/constants";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      whatsappPhone?: string;
      city?: string;
    };

    const name = body.name?.trim();
    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Ingresá un nombre válido." }, { status: 400 });
    }

    const whatsappPhone = body.whatsappPhone ? normalizeWhatsAppPhone(body.whatsappPhone) : null;
    const city = body.city?.trim() || null;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        whatsappPhone: whatsappPhone || null,
        city,
      },
      select: { id: true, name: true, email: true, whatsappPhone: true, city: true, role: true },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Error actualizando perfil:", err);
    return NextResponse.json({ error: "No se pudo guardar el perfil." }, { status: 500 });
  }
}
