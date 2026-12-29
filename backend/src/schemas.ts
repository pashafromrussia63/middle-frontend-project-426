import { z } from "zod";

export const SignupRequest = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type SignupRequest = z.infer<typeof SignupRequest>;

export const SigninRequest = z.object({
  email: z.string().email(),
  password: z.string(),
});

export type SigninRequest = z.infer<typeof SigninRequest>;

export const CatalogQuery = z.object({
  category: z.string().optional(),
  priceMin: z.coerce.number().int().min(0).optional(),
  priceMax: z.coerce.number().int().min(0).optional(),
  available: z
    .union([z.literal("true"), z.literal("false"), z.boolean()])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === true || v === "true")),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export type CatalogQuery = z.infer<typeof CatalogQuery>;