import type { RequestHandler } from "express";
import { AuthorizationError } from "../shared/errors/app-error";

export function authorizePermission(...required: string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) return next(new AuthorizationError());
    const allowed = required.every((permission) => req.auth?.permissions.includes(permission));
    next(allowed ? undefined : new AuthorizationError());
  };
}
