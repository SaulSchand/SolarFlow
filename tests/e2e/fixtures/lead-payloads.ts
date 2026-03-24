export type WebhookLeadPayload = {
  name: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  propertyType: "RESIDENTIAL" | "COMMERCIAL" | "RURAL";
  averageBill: number;
  ownershipType: "OWNER" | "TENANT" | "BUSINESS_OWNER";
  areaAvailable?: number;
  interestLevel: "HIGH" | "MEDIUM" | "LOW";
  urgency: "IMMEDIATE" | "THIS_MONTH" | "EXPLORING";
  channel: "WEB_FORM" | "WHATSAPP" | "CHAT" | "EMAIL";
  initialMessage?: string;
};

export const E2E_LEAD_PREFIX = "ZZ E2E";

function buildSuffix(label: string) {
  const normalized = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${normalized}-${unique}`;
}

export function buildWebhookLeadPayload(
  label: string,
  overrides: Partial<WebhookLeadPayload> = {},
): WebhookLeadPayload {
  const suffix = buildSuffix(label);

  return {
    name: `${E2E_LEAD_PREFIX} ${label} ${suffix}`,
    phone: `119${String(Math.floor(10000000 + Math.random() * 89999999))}`,
    email: `zz-e2e-${suffix}@example.com`,
    city: "Campinas",
    state: "SP",
    propertyType: "RESIDENTIAL",
    averageBill: 920,
    ownershipType: "OWNER",
    areaAvailable: 120,
    interestLevel: "HIGH",
    urgency: "IMMEDIATE",
    channel: "WHATSAPP",
    initialMessage: "Quero proposta com urgencia para reduzir a conta ainda neste mes.",
    ...overrides,
  };
}

export function buildInvalidWebhookPayload() {
  return {
    name: "Z",
    phone: "123",
    city: "S",
    state: "SPS",
    propertyType: "RESIDENTIAL",
    averageBill: -50,
    ownershipType: "OWNER",
    interestLevel: "HIGH",
    urgency: "IMMEDIATE",
    channel: "WHATSAPP",
  };
}
