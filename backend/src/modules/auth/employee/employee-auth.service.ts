import crypto from "crypto";
import { UserRepository } from "../../user/user.repository";
import { PasswordService } from "../../../infrastructure/security/password.service";
import { TokenService } from "../../../infrastructure/security/token.service";
import { jwtConfig } from "../../../config/jwt.config";
import { AuthenticationError, ConflictError, NotFoundError } from "../../../shared/errors/app-error";
import { SessionRepository } from "../session/session.repository";
import { parseDuration } from "../shared/duration";
import type { AuthResult, AuthUser } from "../shared/auth.types";

export class EmployeeAuthService {
  constructor(
    private readonly users = new UserRepository(),
    private readonly sessions = new SessionRepository(),
    private readonly passwords = new PasswordService(),
    private readonly tokens = new TokenService()
  ) {}

  async login(email: string, password: string): Promise<AuthResult> {
    const user = await this.users.findByEmailWithPassword(email);
    if (!user || !user.passwordHash || !user.isActive ||
        user.roles.includes("super-admin") ||
        !(await this.passwords.verify(password, user.passwordHash))) {
      throw new AuthenticationError("Invalid credentials");
    }

    const sessionId = crypto.randomUUID();
    const family = crypto.randomUUID();
    const accessToken = this.tokens.signAccess(jwtConfig.employee, user._id.toString(), sessionId);
    const refreshToken = this.tokens.signRefresh(jwtConfig.employee, user._id.toString(), sessionId, family);
    await this.sessions.create({
      userId: user._id.toString(),
      sessionId,
      refreshTokenHash: this.tokens.hashRefreshToken(refreshToken),
      tokenFamily: family,
      expiresAt: new Date(Date.now() + parseDuration(process.env.EMPLOYEE_REFRESH_TOKEN_EXPIRES_IN || "7d"))
    });

    return { user: this.toUser(user), accessToken, refreshToken, sessionId };
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    let payload;
    try {
      payload = this.tokens.verifyRefresh(refreshToken, jwtConfig.employee);
    } catch {
      throw new AuthenticationError("Refresh session is invalid or expired");
    }
    if (payload.typ !== "refresh" || !payload.sub || !payload.sid || !payload.family) {
      throw new AuthenticationError("Refresh session is invalid");
    }

    const previousHash = this.tokens.hashRefreshToken(refreshToken);
    const existing = await this.sessions.findActive(payload.sid);
    if (!existing) throw new AuthenticationError("Refresh session is invalid");
    if (existing.refreshTokenHash !== previousHash) {
      await this.sessions.revokeFamily(payload.family);
      throw new AuthenticationError("Refresh token reuse detected");
    }

    const user = await this.users.findById(payload.sub);
    if (!user || !user.isActive || user.roles.includes("super-admin")) {
      await this.sessions.revoke(payload.sid);
      throw new AuthenticationError("Account is unavailable");
    }

    const nextRefresh = this.tokens.signRefresh(jwtConfig.employee, payload.sub, payload.sid, payload.family);
    const expiresAt = new Date(Date.now() + parseDuration(process.env.EMPLOYEE_REFRESH_TOKEN_EXPIRES_IN || "7d"));
    const rotated = await this.sessions.rotate(payload.sid, previousHash, this.tokens.hashRefreshToken(nextRefresh), expiresAt);
    if (!rotated) {
      await this.sessions.revokeFamily(payload.family);
      throw new AuthenticationError("Refresh token reuse detected");
    }

    const accessToken = this.tokens.signAccess(jwtConfig.employee, payload.sub, payload.sid);
    return { user: this.toUser(user), accessToken, refreshToken: nextRefresh, sessionId: payload.sid };
  }

  async me(userId: string) {
    const user = await this.users.findById(userId);
    if (!user || user.roles.includes("super-admin")) throw new NotFoundError("Employee not found");
    return this.toUser(user);
  }

  async logout(sessionId: string) {
    await this.sessions.revoke(sessionId);
  }
  async logoutAll(userId: string) {
    await this.sessions.revokeAll(userId);
  }

  private toUser(employee: any): AuthUser {
    return {
      id: employee._id.toString(),
      email: employee.email,
      firstName: employee.firstName,
      lastName: employee.lastName,
      isActive: employee.isActive,
      roles: employee.roles as string[],
      permissions: employee.permissions as string[]
    };
  }
}
