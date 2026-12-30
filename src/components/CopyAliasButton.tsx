"use client";

import { useState } from "react";
import { IconCheck } from "@/components/icons/AdoptaIcons";

export function CopyAliasButton({ alias }: { alias: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(alias);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#BF5832]"
    >
      {copied ? (
        <>
          <IconCheck className="h-4 w-4" />
          <span>¡Copiado!</span>
        </>
      ) : (
        <span>Copiar alias</span>
      )}
    </button>
  );
}
