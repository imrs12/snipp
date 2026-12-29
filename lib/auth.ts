import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { redisStorage } from "@better-auth/redis-storage";
import { Redis } from "ioredis";
import { prisma } from "@/lib/prisma";

const redis = new Redis(process.env.REDIS_URL!);

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  secondaryStorage: redisStorage({ client: redis, keyPrefix: "snipp:" }),
  session: { storeSessionInDatabase: true },
  rateLimit: { enabled: true, storage: "secondary-storage" },
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [nextCookies()],
});