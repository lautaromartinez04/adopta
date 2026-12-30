"use client";

import { useState } from "react";
import { IconAlert, IconCheck, IconClose } from "@/components/icons/AdoptaIcons";

const REASONS = [
  "Intento de venta / pedido de dinero",
  "Datos falsos o engañosos",
  "Spam o contenido inapropiado",
  "El animal ya fue adoptado",
  "Otro motivo",
];

export function ReportPostButton({ petPostId }: { petPostId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petPostId, reason, details }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No pudimos enviar el reporte.");
        return;
      }
      setSent(true);
    } catch {
      setError("Error de conexión.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setSent(false);
          setError("");
        }}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#8C7E70] transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <IconAlert className="h-3.5 w-3.5" />
        <span>Reportar publicación (ej. intento de venta)</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#2B241D]">
                Reportar publicación
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-full p-1 text-[#6E6256] hover:bg-[#FAF7F2]"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            {sent ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-[#5E7A60]/30 bg-[#5E7A60]/10 p-4 text-sm text-[#3F5941]">
                  <p className="inline-flex items-center gap-2 font-bold">
                    <IconCheck className="h-4 w-4" />
                    ¡Gracias por avisar!
                  </p>
                  <p className="mt-1">
                    Recibimos tu reporte y lo vamos a revisar desde administración.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full cursor-pointer rounded-xl bg-[#2B241D] py-2.5 text-sm font-bold text-white"
                >
                  Cerrar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                {error && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
                )}

                <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
                  <span>Motivo</span>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2.5 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
                  >
                    {REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[#574C42]">
                  <span>Detalle (opcional)</span>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Contanos brevemente qué pasó..."
                    className="w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-3 py-2 text-sm font-normal text-[#2B241D] focus:border-[#D96B43] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full cursor-pointer rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {sending ? "Enviando..." : "Enviar reporte"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
