"use client";

import { useState } from "react";
import Link from "next/link";
import { IconArrowLeft, IconCheck, IconLock } from "@/components/icons/AdoptaIcons";

export default function RecuperarPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState<string | undefined>();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        devResetUrl?: string;
      };

      if (!res.ok) {
        setError(data.error || "No pudimos enviar el correo.");
        setLoading(false);
        return;
      }

      setSentMessage(
        data.message ||
          "Si existe una cuenta con ese email, te enviamos un enlace para restablecer tu clave."
      );
      setDevResetUrl(data.devResetUrl);
    } catch {
      setError("Error de conexión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <Link
        href="/ingresar"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] hover:text-[#D96B43]"
      >
        <IconArrowLeft className="h-4 w-4" />
        Volver a iniciar sesión
      </Link>

      <div className="mt-5 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D96B43]/12 text-[#D96B43]">
            <IconLock className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#2B241D]">
              Recuperar clave
            </h1>
            <p className="text-xs text-[#6E6256]">
              Te enviamos un enlace a tu mail para elegir una nueva
            </p>
          </div>
        </div>

        {sentMessage ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 p-4 text-sm text-[#2F4731]">
              <p className="inline-flex items-center gap-2 font-semibold">
                <IconCheck className="h-4 w-4 shrink-0" />
                Revisá tu correo
              </p>
              <p className="mt-1">{sentMessage}</p>
            </div>

            {devResetUrl && (
              <div className="rounded-2xl border border-[#D99B26]/35 bg-[#FFFBF2] p-4 text-xs text-[#7D5710]">
                <p className="font-bold">Modo local sin SMTP configurado:</p>
                <p className="mt-1">Podés probar el enlace directamente acá:</p>
                <Link
                  href={devResetUrl}
                  className="mt-2 inline-block break-all font-semibold text-[#BF5832] underline"
                >
                  {devResetUrl}
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <label className="block space-y-1.5 text-sm font-semibold text-[#4A4037]">
              <span>Tu email registrado</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#D96B43] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#BF5832] disabled:opacity-60"
            >
              {loading ? "Enviando..." : "Enviar enlace de recuperación"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
