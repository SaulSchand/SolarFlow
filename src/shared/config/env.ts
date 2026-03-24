const INSECURE_AUTH_SECRETS = new Set(["change-me-in-production", "dev-secret-change-me"]);
const LOCALHOST_HOSTNAMES = ["localhost", "127.0.0.1"];

export function isProductionEnvironment() {
  return process.env.NODE_ENV === "production";
}

function readEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function assertCondition(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

export function getAuthSecret() {
  const secret = readEnv("AUTH_SECRET") ?? "dev-secret-change-me";

  if (isProductionEnvironment()) {
    assertCondition(
      secret.length >= 32 && !INSECURE_AUTH_SECRETS.has(secret),
      "AUTH_SECRET must be set to a strong, unique value in production.",
    );
  }

  return secret;
}

export function getAuthEmailFrom() {
  const from = readEnv("AUTH_EMAIL_FROM");

  if (isProductionEnvironment()) {
    assertCondition(from && from.includes("@"), "AUTH_EMAIL_FROM must be configured in production.");
  }

  return from ?? "no-reply@solarflow.ai";
}

export function getResendApiKey() {
  const apiKey = readEnv("RESEND_API_KEY");

  if (isProductionEnvironment()) {
    assertCondition(apiKey, "RESEND_API_KEY must be configured in production.");
  }

  return apiKey;
}

export function getLeadWebhookSecret() {
  const secret = readEnv("LEAD_WEBHOOK_SECRET");

  if (isProductionEnvironment()) {
    assertCondition(secret, "LEAD_WEBHOOK_SECRET must be configured in production.");
  }

  return secret;
}

export function getAppBaseUrl() {
  const baseUrl = readEnv("NEXTAUTH_URL");

  if (!baseUrl) {
    if (isProductionEnvironment()) {
      throw new Error("NEXTAUTH_URL must be configured in production.");
    }

    return "http://localhost:3000";
  }

  if (isProductionEnvironment()) {
    const parsed = new URL(baseUrl);
    assertCondition(parsed.protocol === "https:", "NEXTAUTH_URL must use HTTPS in production.");
    assertCondition(
      !LOCALHOST_HOSTNAMES.includes(parsed.hostname),
      "NEXTAUTH_URL must point to the real deploy host in production.",
    );
  }

  return baseUrl;
}

export function getSeedAdminEmail() {
  const email = readEnv("SEED_ADMIN_EMAIL");

  if (isProductionEnvironment()) {
    assertCondition(email, "SEED_ADMIN_EMAIL must be configured before seeding production users.");
  }

  return email ?? "admin@solarflow.ai";
}

export function getSeedAdminPassword() {
  const password = readEnv("SEED_ADMIN_PASSWORD");

  if (isProductionEnvironment()) {
    assertCondition(
      password && password.length >= 12,
      "SEED_ADMIN_PASSWORD must be configured with at least 12 characters before seeding production users.",
    );
  }

  return password ?? "solar123";
}

export function shouldSeedDefaultUsers() {
  const configured = readEnv("SEED_DEFAULT_USERS");

  if (configured) {
    return configured === "true";
  }

  return !isProductionEnvironment();
}

export function validateProductionEnvironment() {
  if (!isProductionEnvironment()) {
    return;
  }

  getAuthSecret();
  getAuthEmailFrom();
  getResendApiKey();
  getLeadWebhookSecret();
  getAppBaseUrl();
}
