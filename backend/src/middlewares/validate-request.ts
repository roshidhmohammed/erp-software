import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ValidationError } from "../shared/errors/app-error";

export function validateRequest(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(", ");
      return next(new ValidationError(message));
    }
    const parsed = result.data as { body?: unknown };
    req.body = parsed.body ?? req.body;
    next();
  };
}
