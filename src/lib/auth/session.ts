import { cookies } from "next/headers";

import { SESSION_TTL_SECONDS, createSessionToken, verifySessionToken } from "@/lib/auth/session-token";
import { findUserById } from "@/server/repositories/user-repository";

const SESSION_COOKIE = "solarflow-session";

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = verifySessionToken(token);

  if (!userId) {
    return null;
  }

  return findUserById(userId);
}

export async function setSessionCookie(userId: string) {
  (await cookies()).set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

export { SESSION_COOKIE, createSessionToken, verifySessionToken };
