import { redis } from "@/lib/redis";

export async function isRateLimited(userId: string, limit = 5, windowSeconds = 60) {
  const key = `rate:create:${userId}`;

  try {
    const results = await redis
      .multi()
      .incr(key)
      .expire(key, windowSeconds, "NX") // set expiry only on a new counter
      .exec();

    return Number(results?.[0]?.[1]) > limit;
  } catch (err) {
    console.error("Rate limit check failed:", err);
    return false; // if Redis is down, still allow link creation
  }
}