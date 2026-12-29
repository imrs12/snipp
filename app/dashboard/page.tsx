import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Dashboard from "./Dashboard";

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const rows = await prisma.link.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      daily: { where: { day: { gte: new Date(Date.now() - 7 * 86_400_000) } } },
    },
  });

  const links = rows.map((l) => ({
    id: l.id,
    code: l.code,
    url: l.url,
    clicks: l.clicks,
    created: l.createdAt.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }),
    week: l.daily.reduce((sum, d) => sum + d.count, 0),
    expires:
      l.expiresAt?.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }) ??
      "Never",
  }));

  return <Dashboard name={session.user.name} links={links} />;
}
