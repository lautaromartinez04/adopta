import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePasswordResetToken } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() || "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Ingresá un email válido." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    let devResetUrl: string | undefined;

    if (user) {
      const { rawToken, tokenHash } = generatePasswordResetToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
        /\/$/,
        ""
      );
      const resetUrl = `${baseUrl}/restablecer?token=${rawToken}`;

      const result = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });

      if (result.simulated && process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        "Si existe una cuenta con ese email, te enviamos un enlace para restablecer tu contraseña.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (err) {
    console.error("Error en forgot-password:", err);
    return NextResponse.json(
      { error: "No pudimos procesar la solicitud. Intentá nuevamente." },
      { status: 500 }
    );
  }
}
