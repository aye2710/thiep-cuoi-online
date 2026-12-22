import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  ensureDefaultTemplates,
  getWeddingEditorData,
} from "@/lib/wedding-serializer";
import { WeddingEditorShell } from "@/components/editor/WeddingEditorShell";

export default async function WeddingEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  const ownerCheck = await prisma.wedding.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!ownerCheck) {
    notFound();
  }

  if (
    ownerCheck.userId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    redirect("/dashboard");
  }

  const [wedding, templates, systemMusic] = await Promise.all([
    getWeddingEditorData(id),
    ensureDefaultTemplates(),
    prisma.systemMusic.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        artist: true,
        url: true,
        duration: true,
        category: true,
      },
    }),
  ]);

  if (!wedding) {
    notFound();
  }

  return (
    <WeddingEditorShell
      initialWedding={wedding}
      templates={templates}
      systemMusic={systemMusic}
    />
  );
}
