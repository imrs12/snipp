import { prisma } from "@/lib/prisma";

export async function GET() {
  return Response.json({ links: await prisma.link.count() });
}