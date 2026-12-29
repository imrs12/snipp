import { Redis } from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis };

export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: 1,
    commandTimeout: 500, // don't keep visitors waiting on Redis
  });

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;