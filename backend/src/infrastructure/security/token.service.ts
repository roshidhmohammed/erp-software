import crypto from "crypto";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";

export interface PortalTokenConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
  issuer: string;
  audience: string;
}

export class TokenService {
  hashRefreshToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  signAccess(config: PortalTokenConfig, subject: string, sessionId: string): string {
    return jwt.sign(
      { sub: subject, sid: sessionId, jti: crypto.randomUUID(), typ: "access" },
      config.accessSecret,
      { algorithm: "HS256", issuer: config.issuer, audience: config.audience, expiresIn: config.accessExpiresIn } as SignOptions
    );
  }

  signRefresh(config: PortalTokenConfig, subject: string, sessionId: string, family: string): string {
    return jwt.sign(
      { sub: subject, sid: sessionId, jti: crypto.randomUUID(), typ: "refresh", family },
      config.refreshSecret,
      { algorithm: "HS256", issuer: config.issuer, audience: config.audience, expiresIn: config.refreshExpiresIn } as SignOptions
    );
  }

  verifyRefresh(token: string, config: PortalTokenConfig): JwtPayload & { typ: string; sid: string; family: string } {
    return jwt.verify(token, config.refreshSecret, {
      algorithms: ["HS256"],
      issuer: config.issuer,
      audience: config.audience
    }) as JwtPayload & { typ: string; sid: string; family: string };
  }

  verifyAccess(token: string, config: PortalTokenConfig): JwtPayload & { typ: string; sid: string } {
    return jwt.verify(token, config.accessSecret, {
      algorithms: ["HS256"],
      issuer: config.issuer,
      audience: config.audience
    }) as JwtPayload & { typ: string; sid: string };
  }
}
