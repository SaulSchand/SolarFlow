import type {
  CompanySetting,
  Lead,
  LeadClassification,
  LeadStatus,
  User,
} from "@/shared/types/domain";

const now = new Date("2026-03-17T09:00:00.000Z");

export const mockUsers: User[] = [
  {
    id: "user-admin",
    name: "Marina Alves",
    email: "admin@solarflow.ai",
    passwordHash: "$2b$10$GGa3I0SjJ.TwOi119tMUGOVC5T3/SnTC3/FJOBAkxDtvpzQDXnqKm",
    role: "ADMIN",
    createdAt: now.toISOString(),
  },
  {
    id: "user-sales",
    name: "Caio Mendes",
    email: "caio@solarflow.ai",
    passwordHash: "$2b$10$GGa3I0SjJ.TwOi119tMUGOVC5T3/SnTC3/FJOBAkxDtvpzQDXnqKm",
    role: "SALES",
    createdAt: now.toISOString(),
  },
];

function leadBase(
  id: string,
  name: string,
  classification: LeadClassification,
  status: LeadStatus,
  averageBill: number,
  overrides?: Partial<Lead>,
): Lead {
  return {
    id,
    name,
    phone: "+55 11 99999-0000",
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
    city: "Campinas",
    state: "SP",
    propertyType: "RESIDENTIAL",
    averageBill,
    ownershipType: "OWNER",
    areaAvailable: 85,
    interestLevel: "HIGH",
    urgency: "THIS_MONTH",
    classification,
    status,
    assignedUserId: "user-sales",
    source: "website-form",
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 20).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 40).toISOString(),
    messages: [],
    summary: null,
    followUps: [],
    notes: [],
    ...overrides,
  };
}

export const mockLeads: Lead[] = [
  leadBase("lead-1", "Carlos Henrique", "HOT", "QUALIFYING", 960, {
    city: "Ribeirao Preto",
    urgency: "IMMEDIATE",
    source: "whatsapp",
    messages: [
      {
        id: "msg-1",
        leadId: "lead-1",
        channel: "WHATSAPP",
        senderType: "LEAD",
        body: "Quero instalar ainda este mes e tenho conta alta.",
        timestamp: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(),
      },
      {
        id: "msg-2",
        leadId: "lead-1",
        channel: "WHATSAPP",
        senderType: "AI",
        body: "Lead demonstra urgencia e perfil aderente para proposta consultiva.",
        timestamp: new Date(now.getTime() - 1000 * 60 * 60 * 4).toISOString(),
      },
    ],
    summary: {
      id: "summary-1",
      leadId: "lead-1",
      aiSummary:
        "Cliente residencial com conta elevada, telhado disponivel e alta urgencia.",
      recommendation:
        "Agendar contato humano nas proximas 2 horas e validar orientacao do telhado.",
      generatedAt: new Date(now.getTime() - 1000 * 60 * 60 * 4).toISOString(),
    },
    followUps: [
      {
        id: "followup-1",
        leadId: "lead-1",
        scheduledFor: new Date(now.getTime() + 1000 * 60 * 60 * 2).toISOString(),
        status: "PENDING",
        templateKey: "hot_lead_fast_response",
        sentAt: null,
      },
    ],
    notes: [
      {
        id: "note-1",
        leadId: "lead-1",
        userId: "user-sales",
        noteText: "Verificar se o consumo informado ja inclui area gourmet.",
        createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 3).toISOString(),
      },
    ],
  }),
  leadBase("lead-2", "Fernanda Souza", "WARM", "CONTACTED", 540, {
    city: "Sorocaba",
    interestLevel: "MEDIUM",
    messages: [
      {
        id: "msg-3",
        leadId: "lead-2",
        channel: "WEB_FORM",
        senderType: "LEAD",
        body: "Estou pesquisando para minha empresa, talvez no proximo trimestre.",
        timestamp: new Date(now.getTime() - 1000 * 60 * 60 * 12).toISOString(),
      },
    ],
    followUps: [
      {
        id: "followup-2",
        leadId: "lead-2",
        scheduledFor: new Date(now.getTime() + 1000 * 60 * 60 * 12).toISOString(),
        status: "PENDING",
        templateKey: "warm_lead_reminder",
        sentAt: null,
      },
    ],
  }),
  leadBase("lead-3", "Joao Pedro Lima", "COLD", "NEW", 280, {
    city: "Belo Horizonte",
    state: "MG",
    interestLevel: "LOW",
    urgency: "EXPLORING",
    propertyType: "COMMERCIAL",
    ownershipType: "BUSINESS_OWNER",
    source: "chat-widget",
  }),
  leadBase("lead-4", "Patricia Moraes", "INVALID", "LOST", 130, {
    city: "Manaus",
    state: "AM",
    source: "imported-list",
    assignedUserId: null,
  }),
];

export const mockCompanySetting: CompanySetting = {
  id: "company-setting-1",
  companyName: "SolarFlow Energia",
  coverageArea: "SP, MG e PR",
  workingHours: "Seg a Sex, 08:00-18:00",
  welcomeMessage:
    "Obrigado pelo interesse. Vamos entender seu perfil para direcionar a equipe comercial.",
  followUpDelayHours: 6,
  classificationRules: {
    hotBillThreshold: 800,
    warmBillThreshold: 400,
    invalidStates: ["AM", "RR"],
  },
  createdAt: now.toISOString(),
  updatedAt: now.toISOString(),
};
