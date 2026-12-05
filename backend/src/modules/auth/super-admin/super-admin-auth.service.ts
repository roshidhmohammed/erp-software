import crypto from "crypto";
import { UserRepository } from "../../user/user.repository";
import { PasswordService } from "../../../infrastructure/security/password.service";
import { TokenService } from "../../../infrastructure/security/token.service";
import { jwtConfig } from "../../../config/jwt.config";
import { AuthenticationError, NotFoundError } from "../../../shared/errors/app-error";
import { SessionRepository } from "../session/session.repository";
import { parseDuration } from "../shared/duration";
import type { AuthResult, AuthUser } from "../shared/auth.types";

export class SuperAdminAuthService {
  constructor(
    private readonly users = new UserRepository(),
    private readonly sessions = new SessionRepository(),
    private readonly passwords = new PasswordService(),
    private readonly tokens = new TokenService()
  ) {}

  async login(email: string, password: string): Promise<AuthResult> {
    const admin = await this.users.findByEmailWithPassword(email);
    if (!admin || !admin.passwordHash || !admin.isActive ||
        !admin.roles.includes("super-admin") ||
        !(await this.passwords.verify(password, admin.passwordHash))) {
      throw new AuthenticationError("Invalid credentials");
    }

    const sessionId = crypto.randomUUID();
    const family = crypto.randomUUID();
    const accessToken = this.tokens.signAccess(jwtConfig.admin, admin._id.toString(), sessionId);
    const refreshToken = this.tokens.signRefresh(jwtConfig.admin, admin._id.toString(), sessionId, family);
    await this.sessions.create({
      userId: admin._id.toString(),
      sessionId,
      refreshTokenHash: this.tokens.hashRefreshToken(refreshToken),
      tokenFamily: family,
      expiresAt: new Date(Date.now() + parseDuration(process.env.ADMIN_REFRESH_TOKEN_EXPIRES_IN || "1d"))
    });
    return { user: this.toUser(admin), accessToken, refreshToken, sessionId };
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    let payload;
    try {
      payload = this.tokens.verifyRefresh(refreshToken, jwtConfig.admin);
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
    const admin = await this.users.findById(payload.sub);
    if (!admin || !admin.isActive || !admin.roles.includes("super-admin")) {
      await this.sessions.revoke(payload.sid);
      throw new AuthenticationError("Account is unavailable");
    }
    const nextRefresh = this.tokens.signRefresh(jwtConfig.admin, payload.sub, payload.sid, payload.family);
    const expiresAt = new Date(Date.now() + parseDuration(process.env.ADMIN_REFRESH_TOKEN_EXPIRES_IN || "1d"));
    const rotated = await this.sessions.rotate(payload.sid, previousHash, this.tokens.hashRefreshToken(nextRefresh), expiresAt);
    if (!rotated) {
      await this.sessions.revokeFamily(payload.family);
      throw new AuthenticationError("Refresh token reuse detected");
    }
    return {
      user: this.toUser(admin),
      accessToken: this.tokens.signAccess(jwtConfig.admin, payload.sub, payload.sid),
      refreshToken: nextRefresh,
      sessionId: payload.sid
    };
  }

  async me(userId: string) {
    const admin = await this.users.findById(userId);
    if (!admin || !admin.roles.includes("super-admin")) throw new NotFoundError("Super admin not found");
    return this.toUser(admin);
  }
  async logout(sessionId: string) { await this.sessions.revoke(sessionId); }
  async logoutAll(userId: string) { await this.sessions.revokeAll(userId); }

  private toUser(admin: any): AuthUser {
    return {
      id: admin._id.toString(),
      email: admin.email,
      firstName: admin.firstName,
      lastName: admin.lastName,
      isActive: admin.isActive,
      roles: admin.roles as string[],
      permissions: admin.permissions as string[]
    };
  }
}
