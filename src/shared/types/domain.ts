export const leadClassifications = ["HOT", "WARM", "COLD", "INVALID"] as const;
export const leadStatuses = [
  "NEW",
  "QUALIFYING",
  "CONTACTED",
  "PROPOSAL",
  "WON",
  "LOST",
] as const;
export const followUpStatuses = ["PENDING", "SENT", "CANCELED"] as const;

export type LeadClassification = (typeof leadClassifications)[number];
export type LeadStatus = (typeof leadStatuses)[number];
export type FollowUpStatus = (typeof followUpStatuses)[number];
export type MessageChannel = "WEB_FORM" | "WHATSAPP" | "CHAT" | "EMAIL";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "ADMIN" | "SALES";
  createdAt: string;
};

export type LoginFormState = {
  step: "credentials" | "verify";
  email?: string;
  error?: string;
  info?: string;
};

export type Message = {
  id: string;
  leadId: string;
  channel: MessageChannel;
  senderType: "LEAD" | "AI" | "USER" | "SYSTEM";
  body: string;
  timestamp: string;
};

export type LeadSummary = {
  id: string;
  leadId: string;
  aiSummary: string;
  recommendation: string;
  generatedAt: string;
};

export type FollowUp = {
  id: string;
  leadId: string;
  scheduledFor: string;
  status: FollowUpStatus;
  templateKey: string;
  sentAt: string | null;
};

export type LeadNote = {
  id: string;
  leadId: string;
  userId: string;
  noteText: string;
  createdAt: string;
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  propertyType: "RESIDENTIAL" | "COMMERCIAL" | "RURAL";
  averageBill: number;
  ownershipType: "OWNER" | "TENANT" | "BUSINESS_OWNER";
  areaAvailable?: number | null;
  interestLevel: "HIGH" | "MEDIUM" | "LOW";
  urgency: "IMMEDIATE" | "THIS_MONTH" | "EXPLORING";
  classification: LeadClassification;
  status: LeadStatus;
  assignedUserId?: string | null;
  source: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  summary?: LeadSummary | null;
  followUps: FollowUp[];
  notes: LeadNote[];
};

export type CompanySetting = {
  id: string;
  companyName: string;
  coverageArea: string;
  workingHours: string;
  welcomeMessage: string;
  followUpDelayHours: number;
  classificationRules: {
    hotBillThreshold: number;
    warmBillThreshold: number;
    invalidStates: string[];
  };
  createdAt: string;
  updatedAt: string;
};

export type DashboardMetrics = {
  totalLeads: number;
  hotLeads: number;
  pendingFollowUps: number;
  conversionWindowLeads: number;
  hotLeadsWithoutOwner: number;
  leadsAwaitingAction: number;
  summariesGenerated: number;
  sentFollowUps: number;
  leadsToday: number;
  summariesToday: number;
  followUpsCreatedToday: number;
  followUpsSentToday: number;
  lastLeadReceivedAt: string | null;
};
