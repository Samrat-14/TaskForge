import { z } from "zod";

export const cancelReasonSchema = z.enum([
  "too_expensive",
  "missing_features",
  "switched_service",
  "unused",
  "other",
]);

export const CANCEL_REASONS = [
  { value: "too_expensive", label: "Too expensive for our team size" },
  { value: "missing_features", label: "Missing features we need" },
  { value: "switched_service", label: "Switching to another tool" },
  { value: "unused", label: "Client project ended" },
  { value: "other", label: "Other" },
];
