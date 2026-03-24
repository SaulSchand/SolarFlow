import { z } from "zod";

export const updateLeadStatusSchema = z.object({
  status: z.enum(["NEW", "QUALIFYING", "CONTACTED", "PROPOSAL", "WON", "LOST"]),
});

export const assignLeadSchema = z.object({
  assignedUserId: z.string().min(1).nullable(),
});

export const createLeadSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  email: z.email().optional(),
  city: z.string().min(2),
  state: z.string().min(2).max(2),
  propertyType: z.enum(["RESIDENTIAL", "COMMERCIAL", "RURAL"]),
  averageBill: z.number().int().positive(),
  ownershipType: z.enum(["OWNER", "TENANT", "BUSINESS_OWNER"]),
  areaAvailable: z.number().int().positive().optional(),
  interestLevel: z.enum(["HIGH", "MEDIUM", "LOW"]),
  urgency: z.enum(["IMMEDIATE", "THIS_MONTH", "EXPLORING"]),
  source: z.string().min(2),
});

export const webhookLeadSchema = createLeadSchema.omit({ source: true }).extend({
  channel: z.enum(["WEB_FORM", "WHATSAPP", "CHAT", "EMAIL"]).default("WEB_FORM"),
  initialMessage: z.string().min(4).optional(),
});

export const noteSchema = z.object({
  noteText: z.string().min(4),
});
