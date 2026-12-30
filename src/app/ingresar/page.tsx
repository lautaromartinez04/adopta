"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { IconArrowLeft, IconLock } from "@/components/icons/AdoptaIcons";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No pudimos iniciar sesión.");
        setLoading(false);
        return;
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Error de conexión. Intentá nuevamente.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] hover:text-[#D96B43]"
      >
        <IconArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="mt-5 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D96B43]/12 text-[#D96B43]">
            <IconLock className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#2B241D]">Iniciar sesión</h1>
            <p className="text-xs text-[#6E6256]">Ingresá para publicar o gestionar tus animales</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <label className="block space-y-1.5 text-sm font-semibold text-[#4A4037]">
            <span>Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-sm font-semibold text-[#4A4037]">
            <div className="flex items-center justify-between">
              <span>Contraseña</span>
              <Link
                href="/recuperar"
                className="text-xs font-semibold text-[#D96B43] hover:underline"
              >
                ¿Olvidaste tu clave?
              </Link>
            </div>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:bg-white focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-[#D96B43] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#BF5832] disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6E6256]">
          ¿Todavía no tenés cuenta?{" "}
          <Link
            href={`/registro${nextUrl ? `?next=${encodeURIComponent(nextUrl)}` : ""}`}
            className="font-bold text-[#D96B43] hover:underline"
          >
            Crear cuenta gratis
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function IngresarPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
