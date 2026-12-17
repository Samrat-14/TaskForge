import { z } from "zod";

// import { templateKeys } from "@/lib/templates";

// export const uploadedImageUrl = z
//   .url({ protocol: /^https$/ })
//   .refine(
//     (url) => new URL(url).hostname.endsWith(".public.blob.vercel-storage.com"),
//     "Upload the image again.",
//   );

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(50, "Use at most 50 characters"),
  // logo: z.union([z.literal(""), uploadedImageUrl]),
  // template: z.enum(templateKeys),
});
