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