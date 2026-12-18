import { z } from "zod";

export const statusesSchema = z.array(
  z.object({ key: z.string(), name: z.string(), color: z.string() }),
);

export type BoardStatus = z.infer<typeof statusesSchema>[number];

export function parseStatuses(value: unknown): BoardStatus[] {
  const result = statusesSchema.safeParse(value);
  return result.success ? result.data : [];
}

export function formatTaskKey(prefix: string | null, number: number) {
  return `${prefix ?? "TF"}-${number}`;
}

export const DEFAULT_STATUSES: BoardStatus[] = [
  { key: "backlog", name: "Backlog", color: "#A1A1AA" },
  { key: "progress", name: "In Progress", color: "#2563EB" },
  { key: "review", name: "Review", color: "#9333EA" },
  { key: "done", name: "Done", color: "#16A34A" },
];
