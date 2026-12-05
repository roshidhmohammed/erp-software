export type UserRole = "super_admin" | "employee";
export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
}
export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
}
export interface LoginPayload {
  email: string;
  password: string;
}
export interface RegisterPayload extends LoginPayload {
  confirmPassword: string;
}
