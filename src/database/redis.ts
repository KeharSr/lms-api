import "dotenv/config";
import { Redis } from "ioredis";

const redisUrl = process.env.REDIS_URL;
export const redis = new Redis(redisUrl ?? "");

redis.on("ready", () => {
  console.log("Connected to Redis:", redisUrl);
});

redis.on("error", (err) => {
  console.error("Redis error:", err.message);
});
