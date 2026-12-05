import crypto from "crypto";
import { jwtConfig } from "../../config/jwt.config";
import { PasswordService } from "../../infrastructure/security/password.service";
import { TokenService } from "../../infrastructure/security/token.service";
import { AuthenticationError } from "../../shared/errors/app-error";
import { UserRepository } from "../user/user.repository";
import { SessionRepository } from "./session/session.repository";
import { parseDuration } from "./shared/duration";
import type { AuthResult } from "./shared/auth.types";

type Portal = "employee" | "admin";

export class AuthService {
  constructor(
    private readonly users = new UserRepository(),
    private readonly sessions = new SessionRepository(),
    private readonly passwords = new PasswordService(),
    private readonly tokens = new TokenService()
  ) {}

  async login(email: string, password: string): Promise<AuthResult & { portal: Portal }> {
    const user = await this.users.findByEmailWithPassword(email);
    if (!user || !user.passwordHash || !user.isActive ||
        !(await this.passwords.verify(password, user.passwordHash))) {
      throw new AuthenticationError("Invalid credentials");
    }

    const isAdmin = user.roles.includes("super-admin");
    const hasEmployeeRole = user.roles.some((role) =>
      ["employee", "manager", "department-head"].includes(role)
    );
    if (!isAdmin && !hasEmployeeRole) throw new AuthenticationError("Invalid credentials");

    const portal: Portal = isAdmin ? "admin" : "employee";
    const config = isAdmin ? jwtConfig.admin : jwtConfig.employee;
    const refreshExpiresIn = isAdmin
      ? process.env.ADMIN_REFRESH_TOKEN_EXPIRES_IN || "1d"
      : process.env.EMPLOYEE_REFRESH_TOKEN_EXPIRES_IN || "7d";
    const sessionId = crypto.randomUUID();
    const tokenFamily = crypto.randomUUID();
    const accessToken = this.tokens.signAccess(config, user._id.toString(), sessionId);
    const refreshToken = this.tokens.signRefresh(config, user._id.toString(), sessionId, tokenFamily);

    await this.sessions.create({
      userId: user._id.toString(),
      sessionId,
      refreshTokenHash: this.tokens.hashRefreshToken(refreshToken),
      tokenFamily,
      expiresAt: new Date(Date.now() + parseDuration(refreshExpiresIn))
    });

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        isActive: user.isActive,
        roles: user.roles as string[],
        permissions: user.permissions as string[]
      },
      accessToken,
      refreshToken,
      sessionId,
      portal
    };
  }
}
