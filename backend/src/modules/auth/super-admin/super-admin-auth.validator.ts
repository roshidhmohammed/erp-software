import { z } from "zod";

export const superAdminLoginSchema = z.object({
  body: z.object({
    email: z.email(),
    password: z.string().min(8).max(128)
  }).strict(),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});
