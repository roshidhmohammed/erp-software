import type { RequestHandler } from "express";
import { TokenService } from "../infrastructure/security/token.service";
import { jwtConfig } from "../config/jwt.config";
import { AuthenticationError } from "../shared/errors/app-error";
import { UserRepository } from "../modules/user/user.repository";
import { SessionRepository } from "../modules/auth/session/session.repository";

export const authenticateSuperAdmin: RequestHandler = async (req, _res, next) => {
  try {
    const token = req.cookies?.admin_access_token;
    if (!token) throw new AuthenticationError("Missing admin authentication");
    const payload = new TokenService().verifyAccess(token, jwtConfig.admin);
    if (payload.typ !== "access" || !payload.sub || !payload.sid) {
      throw new AuthenticationError("Invalid admin authentication");
    }
    const [admin, session] = await Promise.all([
      new UserRepository().findById(payload.sub),
      new SessionRepository().findActive(payload.sid)
    ]);
    if (!admin || !admin.isActive || !admin.roles.includes("super-admin") ||
        !session || session.userId.toString() !== payload.sub) {
      throw new AuthenticationError("Session is invalid or revoked");
    }
    req.auth = {
      userId: payload.sub,
      sessionId: payload.sid,
      permissions: admin.permissions as string[],
      roles: admin.roles as string[]
    };
    next();
  } catch (error) {
    next(error instanceof Error ? error : new AuthenticationError("Invalid admin authentication"));
  }
};
