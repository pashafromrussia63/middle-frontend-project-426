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
        .union([z.literal("true"), z.literal("false")])
        .transform((v) => v === "true")
        .optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export type CatalogQuery = z.infer<typeof CatalogQuery>;

export const OrderInput = z.object({
    deliveryMethod: z.enum(["delivery", "pickup"]),
    recipientName: z.string().min(1),
    phone: z.string().min(1),
    address: z.string().optional(),
    items: z
        .array(
        z.object({
            productId: z.number().int(),
            quantity: z.number().int().min(1),
        }),
        )
        .min(1),
});

export type OrderInput = z.infer<typeof OrderInput>;