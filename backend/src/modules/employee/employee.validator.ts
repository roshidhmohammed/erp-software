import { z } from "zod";

export const inviteEmployeeSchema = z.object({
  body: z.object({
    email: z.email()
  }).strict(),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

export const registerEmployeeSchema = z.object({
  body: z.object({
    email: z.email(),
    password: z.string().min(12).max(128),
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional()
  }).strict(),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

export const updateEmployeeSchema = z.object({
  body: z.object({
    email: z.email().transform((email) => email.trim().toLowerCase()).optional(),
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    isActive: z.boolean().optional(),
    roles: z.array(z.enum(["employee"])).optional(),
    permissions: z.array(z.enum(["employee:read", "employee:create", "employee:update", "employee:delete"])).optional()
  }).strict().refine((body) => Object.keys(body).length > 0, "At least one field is required"),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) })
});

export const employeeIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) })
});
