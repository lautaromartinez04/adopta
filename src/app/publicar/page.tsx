import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PetForm } from "@/components/PetForm";
import { IconArrowLeft } from "@/components/icons/AdoptaIcons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Publicar en adopción",
};

export default async function PublicarPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/ingresar?next=/publicar");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6256] hover:text-[#D96B43]"
      >
        <IconArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="mt-5 rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-[#EFE7DA] pb-5">
          <h1 className="font-display text-2xl font-extrabold text-[#2B241D] sm:text-3xl">
            Publicar animal en adopción gratuita
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6256]">
            Completá los datos claros para ayudar a que encuentre una familia responsable. Al mes te
            vamos a consultar por mail si sigue disponible.
          </p>
        </div>

        <PetForm
          mode="create"
          defaultWhatsApp={user.whatsappPhone}
          defaultCity={user.city}
        />
      </div>
    </div>
  );
}
