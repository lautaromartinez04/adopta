import type { SVGProps } from "react";
import type { Species } from "@prisma/client";

type IconProps = SVGProps<SVGSVGElement>;

/** Logo principal de AdoptaYa (idéntico al favicon: techo amplio + huella de 4 dedos con corazón) */
export function BrandLogo({ className = "h-11 w-11", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="ay-logo-grad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E67D55" />
          <stop offset="100%" stopColor="#C4512A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#ay-logo-grad)" />
      {/* Techo alto y separado de la huella */}
      <path
        d="M10 24.5L32 8.5L54 24.5"
        stroke="#FFF9F2"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 4 dedos en arco */}
      <ellipse cx="18.2" cy="37.2" rx="3.1" ry="4.2" transform="rotate(-24 18.2 37.2)" fill="#FFE7CE" />
      <ellipse cx="27" cy="31.5" rx="3.1" ry="4.4" transform="rotate(-8 27 31.5)" fill="#FFE7CE" />
      <ellipse cx="37" cy="31.5" rx="3.1" ry="4.4" transform="rotate(8 37 31.5)" fill="#FFE7CE" />
      <ellipse cx="45.8" cy="37.2" rx="3.1" ry="4.2" transform="rotate(24 45.8 37.2)" fill="#FFE7CE" />
      {/* Almohadilla corazón */}
      <path
        d="M32 55.2C32 55.2 21.5 49.6 21.5 43.2C21.5 40.1 23.9 38 26.8 38C28.8 38 30.6 39.1 32 40.9C33.4 39.1 35.2 38 37.2 38C40.1 38 42.5 40.1 42.5 43.2C42.5 49.6 32 55.2 32 55.2Z"
        fill="#FFF9F2"
      />
    </svg>
  );
}

/* ==================== ICONOS PERSONALIZADOS DE ESPECIES (32x32, siluetas claras y escalables) ==================== */

/** Todos: huella clásica de 4 dedos con almohadilla natural (sin corazón) */
export function IconAllPets({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <ellipse cx="7.2" cy="14.4" rx="2.1" ry="2.9" transform="rotate(-24 7.2 14.4)" fill="currentColor" />
      <ellipse cx="12.8" cy="9.4" rx="2.1" ry="3.1" transform="rotate(-8 12.8 9.4)" fill="currentColor" />
      <ellipse cx="19.2" cy="9.4" rx="2.1" ry="3.1" transform="rotate(8 19.2 9.4)" fill="currentColor" />
      <ellipse cx="24.8" cy="14.4" rx="2.1" ry="2.9" transform="rotate(24 24.8 14.4)" fill="currentColor" />
      {/* Almohadilla plantar natural (trilobulada redondeada, sin forma de corazón) */}
      <path
        d="M16 15.2C13.3 15.2 11.4 17.3 10.1 19.8C9.1 21.7 9.6 24.1 11.3 25.1C12.7 25.9 14.2 25.2 16 25.2C17.8 25.2 19.3 25.9 20.7 25.1C22.4 24.1 22.9 21.7 21.9 19.8C20.6 17.3 18.7 15.2 16 15.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Perro: silueta clásica de perro parado de perfil (4 patas bien marcadas, lomo, cola alegre y hocico) */
export function IconDog({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M28.8 10.6L26.2 9.8C25.7 8.1 24.2 7 22.3 7C20.7 7 19.5 7.8 18.8 9.1L17 12.7H10.1C9.2 12.7 8.4 13 7.8 13.5L5.7 10.7C5.3 10.1 4.4 10 3.9 10.5C3.4 11 3.4 11.8 3.9 12.4L6.3 15.6C6.1 16.2 6 16.9 6 17.6V25.3C6 26 6.6 26.6 7.3 26.6H7.6C8.3 26.6 8.9 26 8.9 25.3V20.6H10.3V25.3C10.3 26 10.9 26.6 11.6 26.6H11.9C12.6 26.6 13.2 26 13.2 25.3V19.6H17.2V25.3C17.2 26 17.8 26.6 18.5 26.6H18.8C19.5 26.6 20.1 26 20.1 25.3V20.6H21.3V25.3C21.3 26 21.9 26.6 22.6 26.6H22.9C23.6 26.6 24.2 26 24.2 25.3V16.8C24.8 16.1 25.3 15.1 25.6 13.8L28.1 13.4C28.9 13.3 29.5 12.5 29.5 11.7C29.5 11.2 29.2 10.8 28.8 10.6Z"
        fill="currentColor"
      />
      {/* Detalle de oreja caída */}
      <path
        d="M21.4 9.4C20.5 9.7 20 11.1 20.2 12.8C20.3 13.4 21 13.7 21.5 13.3C22.2 12.7 22.4 11.1 22.1 9.9C22 9.5 21.7 9.3 21.4 9.4Z"
        fill="white"
        fillOpacity="0.45"
      />
    </svg>
  );
}

/** Gato: silueta elegante sentada con orejas puntiagudas y cola curva */
export function IconCat({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M21.4 6.2L19.1 8.4C18.3 8.1 17.4 8 16.5 8C15.6 8 14.7 8.1 13.9 8.4L11.6 6.2C11.1 5.7 10.2 6.1 10.3 6.8L10.7 10.7C10.4 11.4 10.3 12.1 10.4 12.9C10.7 14.8 11.9 16.2 13.4 16.9L11.6 23.4C10.3 23.1 9.1 22.2 8.7 20.8C8.3 19.2 9.1 17.8 9.2 17.5C9.6 16.7 9.1 15.8 8.3 15.5C7.5 15.3 6.7 15.7 6.3 16.5C5.6 18 5.2 20.1 5.9 22.2C6.8 25 9.2 26.8 12.6 27H20.6C21.6 27 22.4 26.2 22.4 25.2C22.4 24.4 21.8 23.7 21 23.5L20.5 23.4L19.9 16.8C21.4 16 22.5 14.5 22.7 12.7C22.8 12 22.7 11.3 22.4 10.6L22.8 6.8C22.9 6.1 22 5.7 21.4 6.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Conejo: silueta de perfil con orejas largas, cuerpo redondeado y colita pompón */
export function IconRabbit({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Colita pompón */}
      <circle cx="7.4" cy="21.4" r="2.7" fill="currentColor" />
      {/* Cuerpo + cabeza + orejas largas */}
      <path
        d="M25.6 16.6C25.2 15.3 23.9 14.5 22.4 14.4C22.1 13.7 21.6 13.1 21 12.6C22.5 10.6 23.2 7.5 22.1 6.1C21.2 5 19.6 5.9 18.6 8.2C18.5 6.4 17.7 5 16.5 5.1C15.1 5.2 14.6 7.8 15.5 11.1C15.7 11.7 15.9 12.2 16.2 12.7C12.3 13.2 9.2 16.3 9.2 20.4C9.2 22.6 10.1 24.3 11.5 25.4L11.2 25.6C10.6 26.1 11 27 11.8 27H23.2C24.2 27 24.9 26.2 24.9 25.3C24.9 24.5 24.3 23.8 23.5 23.7L21.9 23.5C22.3 22.6 22.6 21.5 22.6 20.4V19.6C24.4 19.5 26 18.3 25.6 16.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Ave: silueta de pájaro de perfil con pico definido, ala y cola */
export function IconBird({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M27.6 11.2L24.2 10.3C23.5 7.7 21.2 5.9 18.4 5.9C15.1 5.9 12.5 8.4 12.2 11.7C9.4 13 6.5 15.5 4.4 19.4C7.2 21.1 10.8 22.3 14.9 22.3C19.8 22.3 24.1 18.9 24.4 13.6L27.7 12.4C28.3 12.2 28.2 11.4 27.6 11.2Z"
        fill="currentColor"
      />
      {/* Patitas */}
      <path
        d="M14.2 22.2V26.4M17.8 21.8V26.4M12.4 26.4H16M16.4 26.4H19.6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Otros animales: silueta simpática de tortuga / pequeña mascota (muy distinta a perro, gato, conejo y ave) */
export function IconOtherPet({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Caparazón abombado */}
      <path
        d="M6.4 19.8C6.4 13.4 10.6 9.4 15.8 9.4C20.7 9.4 24.4 13 24.8 18.6H6.4V19.8Z"
        fill="currentColor"
      />
      {/* Cabeza asomada a la derecha */}
      <path
        d="M24.2 18.2C24.2 16 25.5 14.3 27.3 14.3C28.8 14.3 29.8 15.4 29.8 16.8C29.8 18.3 28.6 19.5 26.9 19.6L24.2 19.8V18.2Z"
        fill="currentColor"
      />
      {/* Base + patitas + colita */}
      <path
        d="M4.2 19.6L6.6 18.8H24.6C24.9 18.8 25.2 19.1 25.2 19.5C25.2 20.5 24.4 21.3 23.4 21.3H22.2L22.8 24.2C23 25 22.4 25.8 21.5 25.8H19.7C19 25.8 18.4 25.3 18.3 24.6L17.9 21.3H12.9L12.5 24.6C12.4 25.3 11.8 25.8 11.1 25.8H9.3C8.4 25.8 7.8 25 8 24.2L8.6 21.3H7.2C6 21.3 4.8 20.7 4.2 19.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SpeciesIcon({
  species,
  className = "h-7 w-7",
}: {
  species?: Species;
  className?: string;
}) {
  switch (species) {
    case "DOG":
      return <IconDog className={className} />;
    case "CAT":
      return <IconCat className={className} />;
    case "RABBIT":
      return <IconRabbit className={className} />;
    case "BIRD":
      return <IconBird className={className} />;
    case "OTHER":
      return <IconOtherPet className={className} />;
    default:
      return <IconAllPets className={className} />;
  }
}

/* ==================== ICONOS PERSONALIZADOS DE INTERFAZ ==================== */

export function IconSearch({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="10.8" cy="10.8" r="6.8" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.1" />
      <path d="M16 16L20.5 20.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconLocation({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 21.2C12 21.2 18.8 15.4 18.8 10C18.8 6.2 15.8 3.2 12 3.2C8.2 3.2 5.2 6.2 5.2 10C5.2 15.4 12 21.2 12 21.2Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.5" fill="currentColor" />
    </svg>
  );
}

export function IconSliders({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M4 7H20M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="9" cy="7" r="2.7" fill="#FAF7F2" stroke="currentColor" strokeWidth="2" />
      <circle cx="15" cy="17" r="2.7" fill="#FAF7F2" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function IconFilter({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M4 5.5H20L14.2 12.6V18.5L9.8 16.5V12.6L4 5.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconReset({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M5 9.5C6.2 6.4 9.1 4.4 12.5 4.4C16.9 4.4 20.3 7.8 20.3 12.1C20.3 16.4 16.9 19.8 12.5 19.8C9.4 19.8 6.7 18.1 5.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4.2 5.4V10H8.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconPlusCircle({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8.2V15.8M8.2 12H15.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IconShieldHeart({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 3.2L19 6.2V11.6C19 16.1 16 19.8 12 21.2C8 19.8 5 16.1 5 11.6V6.2L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 12.1L11.1 14L15 10.1"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconHeartWarm({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 20.2C12 20.2 4 15.4 4 9.6C4 6.8 6.1 4.8 8.7 4.8C10.3 4.8 11.4 5.7 12 6.8C12.6 5.7 13.7 4.8 15.3 4.8C17.9 4.8 20 6.8 20 9.6C20 15.4 12 20.2 12 20.2Z"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconInfo({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9.2" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" />
      <path d="M12 10.8V16.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="7.6" r="1.25" fill="currentColor" />
    </svg>
  );
}

export function IconWhatsApp({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 3.2C7.1 3.2 3.2 7.1 3.2 12C3.2 13.7 3.7 15.3 4.5 16.7L3.4 20.8L7.6 19.7C8.9 20.4 10.4 20.8 12 20.8C16.9 20.8 20.8 16.9 20.8 12C20.8 7.1 16.9 3.2 12 3.2Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 8.7C9.1 8.1 8.8 8.2 8.4 8.2C8.1 8.2 7.6 8.4 7.4 8.9C7.1 9.5 7 10.5 7.7 11.7C8.5 13 9.9 14.6 12.1 15.6C13.9 16.4 14.5 16.2 15.2 16C15.9 15.8 16.4 15.1 16.5 14.4C16.6 13.9 16.6 13.6 16.4 13.4C16.1 13.2 15.2 12.8 14.8 12.6C14.4 12.4 14.1 12.5 13.8 12.9C13.5 13.3 13.2 13.7 12.8 13.6C12.3 13.5 11.1 12.9 10.3 11.7C9.9 11.1 10.1 10.8 10.4 10.4C10.6 10.1 10.7 9.8 10.5 9.4L9.4 8.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconShare({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="17.5" cy="6.2" r="2.6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="6.5" cy="12" r="2.6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17.5" cy="17.8" r="2.6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <path d="M8.9 10.8L15.1 7.4M8.9 13.2L15.1 16.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IconCheck({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <path d="M8.2 12.3L10.8 14.9L16 9.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconArrowLeft({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M19 12H5.5M5.5 12L11 6.5M5.5 12L11 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconExpand({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M14.5 5H19V9.5M9.5 19H5V14.5M19 5L13.5 10.5M5 19L10.5 13.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconClose({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconUser({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="8.2" r="3.6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <path d="M5.2 19.6C5.8 16.2 8.4 14.2 12 14.2C15.6 14.2 18.2 16.2 18.8 19.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IconCalendar({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="3.8" y="5.5" width="16.4" height="14.7" rx="3.2" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.9" />
      <path d="M3.8 10.2H20.2M8.2 3.5V6.8M15.8 3.5V6.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IconAlert({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 3.8L20.8 19.2H3.2L12 3.8Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M12 9.6V13.8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="12" cy="16.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function IconCamera({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M4.2 8.5C4.2 7.4 5.1 6.5 6.2 6.5H8.5L9.9 4.6H14.1L15.5 6.5H17.8C18.9 6.5 19.8 7.4 19.8 8.5V17.4C19.8 18.5 18.9 19.4 17.8 19.4H6.2C5.1 19.4 4.2 18.5 4.2 17.4V8.5Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.9" r="3.1" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  );
}

export function IconClock({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" />
      <path d="M12 7.5V12.2L15.2 14.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconLock({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="5.2" y="10.4" width="13.6" height="9.8" rx="3" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <path d="M8.5 10.4V7.6C8.5 5.6 10.1 4 12 4C13.9 4 15.5 5.6 15.5 7.6V10.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="12" cy="15.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function IconBan({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="2" />
      <path d="M6.2 6.2L17.8 17.8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function IconSparkle({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconHomeHeart({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M4 11.2L12 4.4L20 11.2V19.2C20 20 19.3 20.6 18.5 20.6H5.5C4.7 20.6 4 20 4 19.2V11.2Z"
        fill="currentColor"
        fillOpacity="0.13"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M12 17.2C12 17.2 8.4 15.1 8.4 12.8C8.4 11.6 9.3 10.8 10.4 10.8C11.1 10.8 11.7 11.2 12 11.7C12.3 11.2 12.9 10.8 13.6 10.8C14.7 10.8 15.6 11.6 15.6 12.8C15.6 15.1 12 17.2 12 17.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
