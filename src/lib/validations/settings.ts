import { z } from "zod";

export const companySettingsSchema = z.object({
  companyName: z.string().min(2),
  coverageArea: z.string().min(2),
  workingHours: z.string().min(2),
  welcomeMessage: z.string().min(10),
  followUpDelayHours: z.number().int().min(1).max(72),
  classificationRules: z.object({
    hotBillThreshold: z.number().int().positive(),
    warmBillThreshold: z.number().int().positive(),
    invalidStates: z.array(z.string().min(2).max(2)),
  }),
});
