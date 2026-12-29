import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const key = `link:${code}`;

  const cached = await redis.get(key).catch(() => null);
  let link: { id: string; url: string } | null = cached ? JSON.parse(cached) : null;
  console.log(link ? "cache HIT" : "cache MISS");

  if (!link) {
    const row = await prisma.link.findUnique({ where: { code } });
    if (!row || (row.expiresAt && row.expiresAt <= new Date())) {
      return new Response("Link not found", { status: 404 });
    }
    link = { id: row.id, url: row.url };

    // never cache for longer than the link is valid
    const ttl = row.expiresAt
      ? Math.min(3600, Math.ceil((row.expiresAt.getTime() - Date.now()) / 1000))
      : 3600;
    await redis.set(key, JSON.stringify(link), "EX", ttl).catch(() => {});
  }

  const { id, url } = link;
  // count the click after the response is sent
  after(async () => {
  const { count } = await prisma.link.updateMany({
    where: { id }, data: { clicks: { increment: 1 } },
  });
  if (!count) return; // link was deleted

  const day = new Date(new Date().toISOString().slice(0, 10)); // UTC date
  await prisma.click.upsert({
    where: { linkId_day: { linkId: id, day } },
    create: { linkId: id, day },
    update: { count: { increment: 1 } },
  });
});
  return Response.redirect(url, 307);
}