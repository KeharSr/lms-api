import crypto from "crypto";

export const sha256 = (value: string) => {
  return crypto.createHash("sha256").update(value).digest("hex");
};

export const generateRefreshToken = () => {
  return crypto.randomBytes(32).toString("base64url");
};

export const getTokenRevokedKey = (token: string) => {
  return `lms:auth:token:revoked:${sha256(token)}`;
};
