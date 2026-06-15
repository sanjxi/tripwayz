import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

function makeAuthLimiter() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const redis = Redis.fromEnv();
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 m"),
    prefix: "rl-auth",
  });
}

const authLimiter = makeAuthLimiter();

export async function rateLimitAuth(key: string): Promise<boolean> {
  if (!authLimiter) return true;
  try {
    const { success } = await authLimiter.limit(key);
    return success;
  } catch (e) {
    console.error("[rateLimitAuth]", e);
    return true;
  }
}
