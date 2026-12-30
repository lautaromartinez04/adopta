import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MyPostsManager, type MyPostItem } from "@/components/MyPostsManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mis publicaciones",
};

export default async function MisPublicacionesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/ingresar?next=/mis-publicaciones");
  }

  const rawPosts = await prisma.petPost.findMany({
    where: { authorId: user.id },
    include: {
      photos: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  const posts: MyPostItem[] = rawPosts.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    species: p.species,
    speciesOther: p.speciesOther,
    status: p.status,
    city: p.city,
    province: p.province,
    renewedAt: p.renewedAt.toISOString(),
    coverUrl: p.photos[0]?.url ?? null,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <MyPostsManager
        initialPosts={posts}
        user={{
          name: user.name,
          email: user.email,
          whatsappPhone: user.whatsappPhone,
          city: user.city,
        }}
      />
    </div>
  );
}
