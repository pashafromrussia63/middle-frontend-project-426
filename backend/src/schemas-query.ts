import { z } from "zod";

export const CatalogQuery = z.object({
    category: z.string().optional(),
    priceMin: z.coerce.number().int().min(0).optional(),
    priceMax: z.coerce.number().int().min(0).optional(),
    available: z
        .union([z.literal("true"), z.literal("false")])
        .transform((v) => v === "true")
        .optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12),
});