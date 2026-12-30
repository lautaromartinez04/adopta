"use client";

import { useState } from "react";
import { IconClose, IconExpand } from "@/components/icons/AdoptaIcons";

interface Photo {
  id: string;
  url: string;
  sortOrder: number;
}

interface PhotoGalleryProps {
  photos: Photo[];
  alt: string;
}

export function PhotoGallery({ photos, alt }: PhotoGalleryProps) {
  const safePhotos = photos.slice(0, 3);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activePhoto = safePhotos[selectedIndex] ?? safePhotos[0];

  if (!activePhoto) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-3xl border border-[#E8DFD1] bg-[#EFE7DA] text-[#8C7E70]">
        Sin fotos cargadas
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E8DFD1] bg-[#EFE7DA]">
        <img
          src={activePhoto.url}
          alt={alt}
          className="h-full w-full cursor-zoom-in object-cover"
          onClick={() => setLightboxOpen(true)}
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Ampliar foto"
          className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2B241D]/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-opacity hover:bg-[#2B241D]"
        >
          <IconExpand className="h-3.5 w-3.5" />
          Ampliar
        </button>
      </div>

      {safePhotos.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {safePhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={`relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl border-2 transition-all ${
                index === selectedIndex
                  ? "border-[#D96B43] ring-2 ring-[#D96B43]/25"
                  : "border-[#E8DFD1] opacity-80 hover:opacity-100"
              }`}
            >
              <img
                src={photo.url}
                alt={`${alt} - foto ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Cerrar vista ampliada"
            className="absolute right-4 top-4 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <IconClose className="h-6 w-6" />
          </button>
          <img
            src={activePhoto.url}
            alt={alt}
            className="max-h-[90vh] max-w-[95vw] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
