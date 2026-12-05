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

async function restorePortalSession(
  role: AuthUser["role"],
  profilePath: string,
  refreshPath: string,
): Promise<AuthUser | null> {
  try {
    const { data } = await apiClient.get<unknown>(profilePath);
    return normalizeAuthUser(data, role);
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
  }

  try {
    await apiClient.post(refreshPath);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }

  try {
    const { data } = await apiClient.get<unknown>(profilePath);
    return normalizeAuthUser(data, role);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}

export const authService = {
  async me(portal: AuthUser["role"]): Promise<AuthUser | null> {
    const paths: [string, string] = portal === "super_admin"
      ? ["/v1/auth/super-admin/me", "/v1/auth/super-admin/refresh"]
      : ["/v1/auth/employee/me", "/v1/auth/employee/refresh"];
    return restorePortalSession(portal, paths[0], paths[1]);
  },
  async login(payload: LoginPayload, portal: AuthUser["role"]): Promise<AuthUser> {
    const path = portal === "super_admin"
      ? "/v1/auth/super-admin/login"
      : "/v1/auth/employee/login";
    const { data } = await apiClient.post<unknown>(path, payload);
    return normalizeAuthUser(data, portal);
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
  async logout(portal: AuthUser["role"]): Promise<void> {
    const path = portal === "super_admin"
      ? "/v1/auth/super-admin/logout"
      : "/v1/auth/employee/logout";
    await apiClient.post(path);
  },
};
