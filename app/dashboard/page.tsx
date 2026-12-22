import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ensureDefaultTemplates } from "@/lib/wedding-serializer";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const [weddings, templates] = await Promise.all([
    prisma.wedding.findMany({
      where: { userId: session.user.id },
      include: {
        template: { select: { id: true, name: true, slug: true } },
        _count: {
          select: {
            events: true,
            guests: true,
            guestbookEntries: true,
            galleryImages: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    ensureDefaultTemplates(),
  ]);

  const serializedWeddings = weddings.map((w) => ({
    id: w.id,
    slug: w.slug,
    title: w.title,
    status: w.status,
    plan: w.plan,
    updatedAt: w.updatedAt.toISOString(),
    template: w.template,
    _count: w._count,
  }));

  return (
    <DashboardClient
      user={{
        name: session.user.name ?? "Người dùng",
        email: session.user.email ?? "",
        role: session.user.role,
      }}
      initialWeddings={serializedWeddings}
      templates={templates.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        category: t.category,
      }))}
    />
  );
}
