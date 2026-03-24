"use server";

import { redirect } from "next/navigation";

import { authenticateUser } from "@/lib/auth/authenticate";
import {
  createPendingLoginChallenge,
  resendPendingLoginCode,
  verifyPendingLoginCode,
} from "@/lib/auth/login-verification";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session";
import type { LoginFormState } from "@/shared/types/domain";

const defaultLoginState: LoginFormState = {
  step: "credentials",
};

export async function authenticate(
  currentState: LoginFormState = defaultLoginState,
  formData: FormData,
): Promise<LoginFormState> {
  void currentState;
  const intent = formData.get("intent");

  if (intent === "verify") {
    const code = String(formData.get("code") ?? "").trim();
    const result = await verifyPendingLoginCode(code);

    if (!result.ok) {
      return result.state;
    }

    await setSessionCookie(result.userId);
    redirect("/dashboard");
  }

  if (intent === "resend") {
    return resendPendingLoginCode();
  }

  const user = await authenticateUser({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!user) {
    return {
      step: "credentials",
      error: "Credenciais invalidas.",
    };
  }

  return createPendingLoginChallenge(user);
}

export async function logout() {
  await clearSessionCookie();
  redirect("/login");
}
