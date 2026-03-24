import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("validateProductionEnvironment", () => {
  it("falha com segredo padrao em producao", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "change-me-in-production");

    const { validateProductionEnvironment } = await import("./env");

    expect(() => validateProductionEnvironment()).toThrow("AUTH_SECRET");
  });

  it("aceita configuracao obrigatoria valida em producao", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "12345678901234567890123456789012");
    vi.stubEnv("AUTH_EMAIL_FROM", "SolarFlow <no-reply@example.com>");
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubEnv("LEAD_WEBHOOK_SECRET", "webhook-secret");
    vi.stubEnv("NEXTAUTH_URL", "https://app.example.com");

    const { validateProductionEnvironment } = await import("./env");

    expect(() => validateProductionEnvironment()).not.toThrow();
  });
});
