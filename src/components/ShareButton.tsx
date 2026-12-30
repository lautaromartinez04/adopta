"use client";

import { useState } from "react";
import { IconCheck, IconShare } from "@/components/icons/AdoptaIcons";

interface ShareButtonProps {
  title: string;
  text: string;
  url: string;
}

export function ShareButton({ title, text, url }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl = typeof window !== "undefined" ? window.location.href : url;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {
        // User cancelled or Web Share unavailable
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] px-4 py-2.5 text-sm font-semibold text-[#2B241D] transition-colors hover:bg-[#EFE7DA]"
    >
      {copied ? (
        <>
          <IconCheck className="h-4 w-4 text-[#5E7A60]" />
          <span>¡Enlace copiado!</span>
        </>
      ) : (
        <>
          <IconShare className="h-4 w-4 text-[#6E6256]" />
          <span>Compartir publicación</span>
        </>
      )}
    </button>
  );
}
