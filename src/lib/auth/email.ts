import { getAuthEmailFrom, getResendApiKey } from "@/shared/config/env";

type LoginCodeEmailInput = {
  email: string;
  name: string;
  code: string;
};

function getFromAddress() {
  return getAuthEmailFrom();
}

async function sendWithResend(input: LoginCodeEmailInput) {
  const apiKey = getResendApiKey();

  if (!apiKey) {
    return false;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: getFromAddress(),
      to: [input.email],
      subject: "Seu codigo de acesso SolarFlow AI",
      text: [
        `Ola, ${input.name}.`,
        "",
        `Seu codigo para concluir o login e: ${input.code}`,
        "Ele expira em 10 minutos.",
        "",
        "Se voce nao tentou entrar, ignore este e-mail.",
      ].join("\n"),
    }),
  });

  return response.ok;
}

export async function sendLoginCodeEmail(input: LoginCodeEmailInput) {
  const delivered = await sendWithResend(input).catch(() => false);

  if (delivered) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[auth] Codigo de login para ${input.email}: ${input.code}`);
    return true;
  }

  return false;
}
