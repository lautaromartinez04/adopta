import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  AdminDashboard,
  type AdminReportRow,
  type AdminUserRow,
} from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel de Administración",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/ingresar?next=/admin");
  }
  if (user.role !== "ADMIN") {
    redirect("/");
  }

  const [rawUsers, rawReports] = await Promise.all([
    prisma.user.findMany({
      include: {
        shelterProfile: { select: { slug: true, displayName: true } },
        _count: { select: { posts: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.report.findMany({
      include: {
        petPost: {
          select: {
            id: true,
            slug: true,
            name: true,
            species: true,
            city: true,
            author: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const users: AdminUserRow[] = rawUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    city: u.city,
    postsCount: u._count.posts,
    createdAt: u.createdAt.toISOString(),
    shelterSlug: u.shelterProfile?.slug ?? null,
    shelterDisplayName: u.shelterProfile?.displayName ?? null,
  }));

  const reports: AdminReportRow[] = rawReports.map((r) => ({
    id: r.id,
    reason: r.reason,
    details: r.details,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    petPost: {
      id: r.petPost.id,
      slug: r.petPost.slug,
      name: r.petPost.name,
      species: r.petPost.species,
      city: r.petPost.city,
      authorName: r.petPost.author.name,
      authorEmail: r.petPost.author.email,
    },
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminDashboard initialUsers={users} initialReports={reports} />
    </div>
  );
}
