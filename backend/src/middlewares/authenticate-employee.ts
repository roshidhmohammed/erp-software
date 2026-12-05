import type { RequestHandler } from "express";
import { TokenService } from "../infrastructure/security/token.service";
import { jwtConfig } from "../config/jwt.config";
import { AuthenticationError } from "../shared/errors/app-error";
import { UserRepository } from "../modules/user/user.repository";
import { SessionRepository } from "../modules/auth/session/session.repository";

export const authenticateEmployee: RequestHandler = async (req, _res, next) => {
  try {
    const token = req.cookies?.employee_access_token;
    if (!token) throw new AuthenticationError("Missing employee authentication");
    const payload = new TokenService().verifyAccess(token, jwtConfig.employee);
    if (payload.typ !== "access" || !payload.sub || !payload.sid) {
      throw new AuthenticationError("Invalid employee authentication");
    }
    const [employee, session] = await Promise.all([
      new UserRepository().findById(payload.sub),
      new SessionRepository().findActive(payload.sid)
    ]);
    if (!employee || !employee.isActive || employee.roles.includes("super-admin") ||
        !session || session.userId.toString() !== payload.sub) {
      throw new AuthenticationError("Session is invalid or revoked");
    }
    req.auth = {
      userId: payload.sub,
      sessionId: payload.sid,
      permissions: employee.permissions as string[],
      roles: employee.roles as string[]
    };
    next();
  } catch (error) {
    next(error instanceof Error ? error : new AuthenticationError("Invalid employee authentication"));
  }
};
