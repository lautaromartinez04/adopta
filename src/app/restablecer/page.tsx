"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { IconCheck, IconLock } from "@/components/icons/AdoptaIcons";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No pudimos actualizar tu contraseña.");
        setLoading(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Error de conexión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D96B43]/12 text-[#D96B43]">
            <IconLock className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#2B241D]">
              Nueva contraseña
            </h1>
            <p className="text-xs text-[#6E6256]">Elegí tu nueva clave de acceso</p>
          </div>
        </div>

        {done ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 p-4 text-sm text-[#2F4731]">
              <p className="inline-flex items-center gap-2 font-semibold">
                <IconCheck className="h-4 w-4" />
                ¡Contraseña actualizada!
              </p>
              <p className="mt-1">Ya podés iniciar sesión con tu nueva clave.</p>
            </div>
            <Link
              href="/ingresar"
              className="block w-full rounded-xl bg-[#D96B43] px-5 py-3 text-center text-sm font-bold text-white hover:bg-[#BF5832]"
            >
              Ir a iniciar sesión
            </Link>
          </div>
        ) : !token ? (
          <div className="mt-6 space-y-3 text-sm text-red-700">
            <p>El enlace está incompleto o es inválido.</p>
            <Link href="/recuperar" className="font-bold text-[#D96B43] underline">
              Pedir un enlace nuevo
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <label className="block space-y-1.5 text-sm font-semibold text-[#4A4037]">
              <span>Nueva contraseña</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold text-[#4A4037]">
              <span>Repetir nueva contraseña</span>
              <input
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repetí la clave"
                className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#D96B43] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#BF5832] disabled:opacity-60"
            >
              {loading ? "Guardando..." : "Guardar nueva contraseña"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function RestablecerPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
