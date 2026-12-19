import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(60, "Use at most 60 characters"),
  client: z.string().trim().max(60, "Use at most 60 characters"),
});

export const updateProjectSchema = z.object({
  status: z.enum(["ACTIVE", "AT_RISK", "PAUSED", "COMPLETED"]),
  dueDate: z.union([z.iso.date("Pick a valid date"), z.literal("")]),
});
