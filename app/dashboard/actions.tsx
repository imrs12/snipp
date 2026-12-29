"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { redis } from "@/lib/redis";
import { isRateLimited } from "@/lib/rateLimit";

const reserved = ["sign-in", "sign-up", "dashboard", "api"];

async function requireUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Not signed in");
  return session.user.id;
}

export async function createLink(url: string, customCode: string, days = 0) {
  const userId = await requireUserId();
  if (await isRateLimited(userId))
    return { error: "Too many links. Wait a minute and try again." };
  const custom = customCode.trim();

  if (!URL.canParse(url) || !/^https?:\/\//i.test(url))
    return { error: "Enter a full URL starting with http or https." };
  if (new URL(url).host === new URL(process.env.BETTER_AUTH_URL!).host)
    return { error: "You can't shorten a Snipp link." };
  if (custom && !/^[\w-]{3,30}$/.test(custom))
    return { error: "Use 3 to 30 letters, numbers, - or _." };
  if (reserved.includes(custom.toLowerCase()))
    return { error: "That short code is reserved." };

  const code = custom || randomBytes(5).toString("base64url");
  try {
    const expiresAt = [1, 7, 30].includes(days)
      ? new Date(Date.now() + days * 86_400_000)
      : null;
    await prisma.link.create({ data: { url, code, userId, expiresAt } });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    )
      return { error: "That short code is taken. Try again." };
    throw err;
  }
  revalidatePath("/dashboard");
  return {};
}

export async function deleteLink(id: string) {
  const userId = await requireUserId();
  const link = await prisma.link.findFirst({ where: { id, userId } });
  if (!link) return;

  await prisma.link.delete({ where: { id: link.id } });
  await redis.del(`link:${link.code}`).catch(console.error);
  revalidatePath("/dashboard");
}
