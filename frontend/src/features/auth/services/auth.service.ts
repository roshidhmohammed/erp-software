import { apiClient } from "../../../lib/axios/axios-instance";
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "../types/auth.types";
import { z } from "zod";

const apiUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  role: z.string().optional(),
});
const portalSchema = z.enum(["admin", "super_admin", "employee"]);
const authResponseSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: z.object({ user: apiUserSchema, portal: portalSchema.optional() }).optional(),
  user: apiUserSchema.optional(),
  portal: portalSchema.optional(),
});

function normalizeAuthUser(response: unknown): AuthUser {
  const parsed = authResponseSchema.safeParse(response);
  if (!parsed.success) throw new Error("The authentication response was invalid.");

  const apiUser = parsed.data.data?.user ?? parsed.data.user;
  const portal = parsed.data.data?.portal ?? parsed.data.portal;
  if (!apiUser) throw new Error("The authentication response did not include a user.");

  const apiRole = portal ?? apiUser.role;
  const role = apiRole === "admin" || apiRole === "super_admin"
    ? "super_admin"
    : apiRole === "employee"
      ? "employee"
      : null;
  if (!role) throw new Error("The authentication response did not include a valid portal.");

  return {
    id: apiUser.id,
    email: apiUser.email,
    name: apiUser.name ?? ([apiUser.firstName, apiUser.lastName].filter(Boolean).join(" ") || undefined),
    role,
  };
}

export const authService = {
  async me(): Promise<AuthUser | null> {
    try {
      const { data } = await apiClient.get<unknown>("/auth/me");
      return normalizeAuthUser(data);
    } catch {
      return null;
    }
  },
  async login(payload: LoginPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<unknown>("/auth/login", payload);
    return normalizeAuthUser(data);
  },
  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<unknown>(
      "/auth/employee/register",
      payload,
    );
    return normalizeAuthUser(data);
  },
  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },
};
