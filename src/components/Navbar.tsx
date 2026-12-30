import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { IconPlusCircle } from "@/components/icons/AdoptaIcons";
import { UserMenu } from "@/components/UserMenu";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DFD1]/80 bg-[#FAF7F2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Marca */}
        <Link href="/" className="group flex items-center gap-2.5">
          <img
            src="/logo.svg"
            alt="Adoptá"
            className="h-10 w-10 shrink-0 rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#2B241D]">
            Adopt<span className="text-[#D96B43]">á</span>
          </span>
        </Link>

        {/* Navegación limpia al centro */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/"
            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#574C42] transition-colors hover:bg-[#EFE7DA] hover:text-[#2B241D]"
          >
            Explorar
          </Link>
          <Link
            href="/reglas"
            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#574C42] transition-colors hover:bg-[#EFE7DA] hover:text-[#2B241D]"
          >
            Reglas y aviso
          </Link>
          {user?.role === "SHELTER" && (
            <Link
              href={
                user.shelterProfile?.slug
                  ? `/refugios/${user.shelterProfile.slug}`
                  : "/mi-refugio"
              }
              className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#3F5941] transition-colors hover:bg-[#5E7A60]/12"
            >
              Mi refugio
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#BF5832] transition-colors hover:bg-[#D96B43]/12"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Acciones: 1 CTA principal + cuenta limpia */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/publicar"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43] px-4 py-2 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#BF5832] active:scale-[0.98]"
          >
            <IconPlusCircle className="h-4 w-4" />
            <span>Publicar</span>
          </Link>

          {user ? (
            <UserMenu
              name={user.name}
              email={user.email}
              role={user.role}
              shelterSlug={user.shelterProfile?.slug ?? null}
            />
          ) : (
            <Link
              href="/ingresar"
              className="rounded-full border border-[#E8DFD1] bg-white px-4 py-2 text-sm font-semibold text-[#2B241D] transition-colors hover:border-[#D96B43]/50 hover:bg-[#FFF9F4]"
            >
              Ingresar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
