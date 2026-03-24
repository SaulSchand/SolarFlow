import { z } from "zod";

import type { Lead } from "@/shared/types/domain";

import type { LeadSummaryProvider, LeadSummaryRequest, LeadSummaryResult } from "./types";

const responseSchema = z.object({
  aiSummary: z.string().trim().min(1),
  recommendation: z.string().trim().min(1),
});

type OpenAiConfig = {
  apiKey: string;
  model: string;
  baseUrl: string;
};

type OpenAiResponse = {
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
};

function cleanJsonBlock(input: string) {
  const trimmed = input.trim();

  if (!trimmed.startsWith("```")) {
    return trimmed;
  }

  return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
}

export function parseLeadSummaryPayload(input: string): LeadSummaryResult {
  const parsed = JSON.parse(cleanJsonBlock(input));
  return responseSchema.parse(parsed);
}

function buildLeadPrompt(lead: Lead) {
  return [
    "Gere um resumo comercial e uma recomendacao comercial em portugues do Brasil.",
    "Responda somente JSON valido com as chaves aiSummary e recommendation.",
    "Nao use markdown, bullets ou campos extras.",
    "Lead:",
    JSON.stringify(
      {
        id: lead.id,
        name: lead.name,
        city: lead.city,
        state: lead.state,
        propertyType: lead.propertyType,
        averageBill: lead.averageBill,
        ownershipType: lead.ownershipType,
        areaAvailable: lead.areaAvailable,
        interestLevel: lead.interestLevel,
        urgency: lead.urgency,
        classification: lead.classification,
        status: lead.status,
        source: lead.source,
        messages: lead.messages.slice(0, 5).map((message) => ({
          channel: message.channel,
          senderType: message.senderType,
          body: message.body,
          timestamp: message.timestamp,
        })),
      },
      null,
      2,
    ),
  ].join("\n");
}

function extractOutputText(payload: OpenAiResponse) {
  const fragments =
    payload.output?.flatMap((item) =>
      item.type === "message"
        ? item.content?.flatMap((content) =>
            content.type === "output_text" && typeof content.text === "string" ? [content.text] : [],
          ) ?? []
        : [],
    ) ?? [];

  return fragments.join("\n").trim();
}

export function getOpenAiConfigFromEnv(): OpenAiConfig | null {
  if (process.env.AI_PROVIDER && process.env.AI_PROVIDER !== "openai") {
    return null;
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return null;
  }

  return {
    apiKey,
    model: process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini",
    baseUrl: process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1",
  };
}

export class OpenAiLeadSummaryProvider implements LeadSummaryProvider {
  constructor(
    private readonly config: OpenAiConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async generateLeadSummary({ lead }: LeadSummaryRequest): Promise<LeadSummaryResult> {
    const response = await this.fetchImpl(`${this.config.baseUrl}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        store: false,
        max_output_tokens: 250,
        input: [
          {
            role: "developer",
            content: [
              {
                type: "input_text",
                text: "Voce e um analista comercial para energia solar. Resuma leads com clareza comercial e proxima acao objetiva.",
              },
            ],
          },
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: buildLeadPrompt(lead),
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI provider request failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as OpenAiResponse;
    const text = extractOutputText(payload);

    if (!text) {
      throw new Error("OpenAI provider returned an empty response.");
    }

    return parseLeadSummaryPayload(text);
  }
}

export function createLeadSummaryProviderFromEnv(fetchImpl?: typeof fetch): LeadSummaryProvider | null {
  const config = getOpenAiConfigFromEnv();

  return config ? new OpenAiLeadSummaryProvider(config, fetchImpl) : null;
}
