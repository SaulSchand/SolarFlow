import { createHmac, timingSafeEqual } from "node:crypto";

import { getAuthSecret } from "../../shared/config/env";

const SESSION_TTL_SECONDS = 60 * 60 * 8;

function getSecret() {
  return getAuthSecret();
}

function signValue(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

export function createSessionToken(userId: string) {
  const payload = JSON.stringify({
    userId,
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
  });

  return Buffer.from(`${payload}.${signValue(payload)}`, "utf8").toString("base64url");
}

export function verifySessionToken(token: string | undefined) {
  if (!token) {
    return null;
  }

  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const separatorIndex = decoded.lastIndexOf(".");

    if (separatorIndex === -1) {
      return null;
    }

    const payload = decoded.slice(0, separatorIndex);
    const signature = decoded.slice(separatorIndex + 1);
    const expected = signValue(payload);
    const isValid = timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

    if (!isValid) {
      return null;
    }

    const parsed = JSON.parse(payload) as {
      userId?: string;
      expiresAt?: number;
    };

    if (!parsed.userId || typeof parsed.expiresAt !== "number" || parsed.expiresAt <= Date.now()) {
      return null;
    }

    return parsed.userId;
  } catch {
    return null;
  }
}

export { SESSION_TTL_SECONDS };
