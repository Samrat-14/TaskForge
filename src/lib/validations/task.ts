import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Use at least 2 characters")
    .max(140, "Use at most 140 characters"),
  statusKey: z.string().min(1),
});

// export const updateTaskSchema = z.object({
//   title: z
//     .string()
//     .trim()
//     .min(2, "Use at least 2 characters")
//     .max(140, "Use at most 140 characters")
//     .optional(),
//   description: z.string().trim().max(5000, "Keep it under 5,000 characters").optional(),
//   priority: z.enum(["URGENT", "HIGH", "MEDIUM", "LOW"]).optional(),
//   assigneeId: z.string().nullable().optional(),
//   dueDate: z.iso.date().nullable().optional(),
//   labels: z.array(z.string().trim().min(1).max(24)).max(6).optional(),
// });

// export type TaskChanges = z.infer<typeof updateTaskSchema>;

// export const commentSchema = z.object({
//   body: z
//     .string()
//     .trim()
//     .min(1, "Write something first")
//     .max(2000, "Keep comments under 2,000 characters"),
// });
