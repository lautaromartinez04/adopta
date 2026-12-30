import Link from "next/link";
import { IconHomeHeart, IconInfo } from "@/components/icons/AdoptaIcons";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#E8DFD1] bg-[#F4EFE6]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <IconInfo className="mt-0.5 h-5 w-5 shrink-0 text-[#D96B43]" />
            <div className="space-y-1.5 text-sm text-[#574C42]">
              <p className="font-semibold text-[#2B241D]">
                Aviso importante — Solo somos un medio de comunicación
              </p>
              <p>
                <strong>Adoptá</strong> es una plataforma solidaria y{" "}
                <strong>100% gratuita</strong> (está prohibida la venta de animales o el pedido de
                dinero). Funcionamos únicamente como un espacio de difusión y contacto: no
                intervenimos en la entrega ni verificamos a los adoptantes.{" "}
                <strong>
                  La responsabilidad de evaluar y asegurarse de que el animal vaya a una familia
                  responsable recae exclusivamente en quien lo da en adopción.
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-[#6E6256] sm:flex-row">
          <p className="inline-flex items-center gap-1.5">
            <IconHomeHeart className="h-4 w-4 text-[#5E7A60]" />
            <span>Adoptá · Adopción solidaria para todo tipo de animales</span>
          </p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-[#2B241D] hover:underline">
              Explorar animales
            </Link>
            <Link href="/reglas" className="hover:text-[#2B241D] hover:underline">
              Reglas y responsabilidad
            </Link>
            <Link href="/publicar" className="hover:text-[#2B241D] hover:underline">
              Publicar en adopción
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
