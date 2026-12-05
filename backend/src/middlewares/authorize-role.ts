import type { RequestHandler } from "express";
import { AuthorizationError } from "../shared/errors/app-error";

export function authorizeRole(...requiredRoles: string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) return next(new AuthorizationError());
    const allowed = requiredRoles.some((role) => req.auth?.roles.includes(role));
    next(allowed ? undefined : new AuthorizationError());
  };
}
