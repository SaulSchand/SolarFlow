import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { sendLoginCodeEmail } from "@/lib/auth/email";
import { getAuthSecret } from "@/shared/config/env";
import type { LoginFormState, User } from "@/shared/types/domain";
import {
  createLoginVerification,
  findLoginVerificationById,
  invalidateActiveLoginVerifications,
  markLoginVerificationConsumed,
  registerLoginVerificationAttempt,
} from "@/server/repositories/login-verification-repository";
import { findUserById } from "@/server/repositories/user-repository";

const LOGIN_CHALLENGE_COOKIE = "solarflow-login-challenge";
const LOGIN_CODE_TTL_MS = 10 * 60 * 1000;
const LOGIN_CODE_MAX_ATTEMPTS = 5;

type PendingLoginToken = {
  challengeId: string;
  userId: string;
  expiresAt: number;
};

function getSecret() {
  return getAuthSecret();
}

function hashLoginCode(code: string) {
  return createHmac("sha256", getSecret()).update(code).digest("hex");
}

function signPayload(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

function compareHashes(left: string, right: string) {
  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

function encodePendingLoginToken(token: PendingLoginToken) {
  const payload = JSON.stringify(token);
  const signature = signPayload(payload);
  return Buffer.from(`${payload}.${signature}`, "utf8").toString("base64url");
}

function decodePendingLoginToken(value: string | undefined): PendingLoginToken | null {
  if (!value) {
    return null;
  }

  try {
    const decoded = Buffer.from(value, "base64url").toString("utf8");
    const separatorIndex = decoded.lastIndexOf(".");

    if (separatorIndex === -1) {
      return null;
    }

    const payload = decoded.slice(0, separatorIndex);
    const signature = decoded.slice(separatorIndex + 1);
    const expected = signPayload(payload);

    if (!compareHashes(signature, expected)) {
      return null;
    }

    const token = JSON.parse(payload) as PendingLoginToken;

    if (token.expiresAt <= Date.now()) {
      return null;
    }

    return token;
  } catch {
    return null;
  }
}

function generateLoginCode() {
  if (process.env.AUTH_EMAIL_TEST_CODE) {
    return process.env.AUTH_EMAIL_TEST_CODE;
  }

  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

function maskEmail(email: string) {
  const [local, domain] = email.split("@");

  if (!local || !domain) {
    return email;
  }

  const visible = local.length <= 2 ? local[0] ?? "*" : `${local[0]}${"*".repeat(local.length - 2)}${local.at(-1)}`;
  return `${visible}@${domain}`;
}

async function setPendingLoginCookie(token: PendingLoginToken) {
  (await cookies()).set(LOGIN_CHALLENGE_COOKIE, encodePendingLoginToken(token), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(LOGIN_CODE_TTL_MS / 1000),
  });
}

export async function clearPendingLoginCookie() {
  (await cookies()).delete(LOGIN_CHALLENGE_COOKIE);
}

export async function createPendingLoginChallenge(user: User): Promise<LoginFormState> {
  const code = generateLoginCode();
  const expiresAt = new Date(Date.now() + LOGIN_CODE_TTL_MS);

  await invalidateActiveLoginVerifications(user.id);

  const challenge = await createLoginVerification({
    userId: user.id,
    codeHash: hashLoginCode(code),
    expiresAt,
  });

  await setPendingLoginCookie({
    challengeId: challenge.id,
    userId: user.id,
    expiresAt: expiresAt.getTime(),
  });

  const delivered = await sendLoginCodeEmail({
    email: user.email,
    name: user.name,
    code,
  });

  if (!delivered) {
    await clearPendingLoginCookie();
    await invalidateActiveLoginVerifications(user.id);
    return {
      step: "credentials",
      error: "Nao foi possivel enviar o codigo de verificacao. Tente novamente mais tarde.",
    };
  }

  return {
    step: "verify",
    email: maskEmail(user.email),
    info: "Enviamos um codigo de 6 digitos para o seu e-mail.",
  };
}

export async function getPendingLoginState(): Promise<LoginFormState | null> {
  const token = decodePendingLoginToken((await cookies()).get(LOGIN_CHALLENGE_COOKIE)?.value);

  if (!token) {
    return null;
  }

  const user = await findUserById(token.userId);

  if (!user) {
    await clearPendingLoginCookie();
    return null;
  }

  return {
    step: "verify",
    email: maskEmail(user.email),
  };
}

export async function resendPendingLoginCode(): Promise<LoginFormState> {
  const token = decodePendingLoginToken((await cookies()).get(LOGIN_CHALLENGE_COOKIE)?.value);

  if (!token) {
    return {
      step: "credentials",
      error: "Sua verificacao expirou. Entre com e-mail e senha novamente.",
    };
  }

  const user = await findUserById(token.userId);

  if (!user) {
    await clearPendingLoginCookie();
    return {
      step: "credentials",
      error: "Usuario nao encontrado. Tente entrar novamente.",
    };
  }

  return createPendingLoginChallenge(user);
}

export async function verifyPendingLoginCode(code: string): Promise<
  | { ok: true; userId: string }
  | { ok: false; state: LoginFormState }
> {
  const token = decodePendingLoginToken((await cookies()).get(LOGIN_CHALLENGE_COOKIE)?.value);

  if (!token) {
    return {
      ok: false,
      state: {
        step: "credentials",
        error: "Sua verificacao expirou. Entre com e-mail e senha novamente.",
      },
    };
  }

  const user = await findUserById(token.userId);

  if (!user) {
    await clearPendingLoginCookie();
    return {
      ok: false,
      state: {
        step: "credentials",
        error: "Usuario nao encontrado. Tente entrar novamente.",
      },
    };
  }

  const challenge = await findLoginVerificationById(token.challengeId);

  if (!challenge || challenge.userId !== token.userId || challenge.consumedAt || challenge.expiresAt.getTime() <= Date.now()) {
    await clearPendingLoginCookie();
    return {
      ok: false,
      state: {
        step: "credentials",
        error: "O codigo expirou. Entre com e-mail e senha novamente.",
      },
    };
  }

  if (challenge.attempts >= LOGIN_CODE_MAX_ATTEMPTS) {
    await clearPendingLoginCookie();
    await markLoginVerificationConsumed(challenge.id);
    return {
      ok: false,
      state: {
        step: "credentials",
        error: "Numero maximo de tentativas excedido. Faca login novamente.",
      },
    };
  }

  if (!compareHashes(hashLoginCode(code), challenge.codeHash)) {
    const updatedChallenge = await registerLoginVerificationAttempt(challenge.id);

    if (updatedChallenge.attempts >= LOGIN_CODE_MAX_ATTEMPTS) {
      await clearPendingLoginCookie();
      await markLoginVerificationConsumed(challenge.id);
      return {
        ok: false,
        state: {
          step: "credentials",
          error: "Numero maximo de tentativas excedido. Faca login novamente.",
        },
      };
    }

    return {
      ok: false,
      state: {
        step: "verify",
        email: maskEmail(user.email),
        error: "Codigo invalido. Confira o e-mail e tente novamente.",
      },
    };
  }

  await markLoginVerificationConsumed(challenge.id);
  await clearPendingLoginCookie();

  return {
    ok: true,
    userId: user.id,
  };
}
