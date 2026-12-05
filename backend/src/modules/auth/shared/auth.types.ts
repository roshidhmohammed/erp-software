export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  roles: string[];
  permissions: string[];
};

export type AuthResult = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  sessionId: string;
};
