import axios from "axios";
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

function normalizeAuthUser(response: unknown, fallbackRole?: AuthUser["role"]): AuthUser {
  const parsed = authResponseSchema.safeParse(response);
  if (!parsed.success) throw new Error("The authentication response was invalid.");

  const apiUser = parsed.data.data?.user ?? parsed.data.user;
  const portal = parsed.data.data?.portal ?? parsed.data.portal;
  if (!apiUser) throw new Error("The authentication response did not include a user.");

  const apiRole = portal ?? apiUser.role ?? fallbackRole;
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
    for (const [path, role] of [
      ["/v1/auth/super-admin/me", "super_admin"],
      ["/v1/auth/employee/me", "employee"],
    ] as const) {
      try {
        const { data } = await apiClient.get<unknown>(path);
        return normalizeAuthUser(data, role);
      } catch (error) {
        if (!axios.isAxiosError(error)) throw error;
        if (error.response?.status !== 401) throw error;
      }
    }
    return null;
  },
  async login(payload: LoginPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<unknown>("/auth/login", payload);
    return normalizeAuthUser(data);
  },
  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<unknown>(
      "/v1/auth/employee/register",
      {
        email: payload.email,
        password: payload.password,
      },
    );
    return normalizeAuthUser(data, "employee");
  },
  async logout(): Promise<void> {
    for (const path of ["/v1/auth/super-admin/logout", "/v1/auth/employee/logout"]) {
      try {
        await apiClient.post(path);
        return;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) continue;
        throw error;
      }
    }
  },
};
