import Link from "next/link";
import {
  IconArrowLeft,
  IconBan,
  IconClock,
  IconHomeHeart,
  IconInfo,
} from "@/components/icons/AdoptaIcons";

export const metadata = {
  title: "Reglas y aviso de responsabilidad",
};

export default function ReglasPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] hover:text-[#D96B43]"
      >
        <IconArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="mt-5 space-y-5">
        <h1 className="font-display text-3xl font-extrabold text-[#2B241D]">
          Reglas de Adoptá y Aviso de Responsabilidad
        </h1>

        <div className="space-y-2 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#2B241D]">
            <IconInfo className="h-5 w-5 text-[#D96B43]" />
            Solo somos un medio de comunicación
          </h2>
          <p className="text-sm leading-relaxed text-[#4A4037]">
            Adoptá es un espacio comunitario para difundir animales en adopción y facilitar el
            contacto directo entre personas. <strong>No intervenimos en las adopciones</strong> ni
            podemos verificar a cada persona interesada.{" "}
            <strong>
              La responsabilidad de entrevistar, evaluar y asegurarse de que el animal vaya a una
              familia responsable recae exclusivamente en quien lo da en adopción.
            </strong>
          </p>
        </div>

        <div className="space-y-2 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#2B241D]">
            <IconBan className="h-5 w-5 text-[#D96B43]" />
            Adopción 100% gratuita (prohibida la venta)
          </h2>
          <p className="text-sm leading-relaxed text-[#4A4037]">
            Está terminantemente prohibido vender animales, pedir dinero a cambio o disfrazar ventas
            como adopciones. Cualquier publicación sospechosa puede ser reportada y eliminada.
          </p>
        </div>

        <div className="space-y-2 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#2B241D]">
            <IconClock className="h-5 w-5 text-[#5E7A60]" />
            Renovación mensual y limpieza automática
          </h2>
          <p className="text-sm leading-relaxed text-[#4A4037]">
            Para evitar publicaciones viejas o animales ya adoptados que quedaron sin actualizar: al
            cumplirse <strong>1 mes</strong> desde la publicación te enviamos un correo preguntando
            si el animal sigue disponible. Si pasa <strong>1 mes más</strong> sin renovar, la
            publicación y sus fotos se eliminan automáticamente.
          </p>
        </div>

        <div className="space-y-2 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#2B241D]">
            <IconHomeHeart className="h-5 w-5 text-[#5E7A60]" />
            Acceso libre para adoptar, cuenta solo para publicar
          </h2>
          <p className="text-sm leading-relaxed text-[#4A4037]">
            Cualquier persona puede navegar el catálogo y contactar por WhatsApp sin crearse cuenta.
            Solo pedimos registro (email y contraseña) a quienes quieran cargar publicaciones, con
            un máximo de 3 fotos por animal.
          </p>
        </div>
      </div>
    </div>
  );
}
