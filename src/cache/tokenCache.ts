import { redis } from "../database/redis.js";
import { getTokenRevokedKey } from "../utils/auth.utils.js";

export const setTokenRevoked = async (token: string, expSeconds?: number) => {
  try {
    if (!expSeconds) return;

    const ttlSeconds = expSeconds - Math.floor(Date.now() / 1000);
    if (ttlSeconds <= 0) return;

    const authTokenRevokedKey = getTokenRevokedKey(token);

    await redis.set(authTokenRevokedKey, "1", "EX", ttlSeconds);
    console.log("Revoking key:", authTokenRevokedKey, "TTL:", ttlSeconds);
  } catch (error) {
    console.error("Error revoking the token:", error);
  }
};

export const isTokenRevoked = async (token: string) => {
  const authTokenRevokedKey = getTokenRevokedKey(token);
  const exists = await redis.exists(authTokenRevokedKey);
  console.log(
    "Checking revoked key:",
    authTokenRevokedKey,
    "exists:",
    exists === 1,
  );
  return exists === 1;
};
