import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { AppError } from "../shared/errors/app-error";
import { logger } from "../infrastructure/logging/logger";

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  let statusCode = 500;
  let code = "INTERNAL_ERROR";
  let message = "An unexpected error occurred";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Invalid resource data";
  } else if ((error as { code?: number }).code === 11000) {
    statusCode = 409;
    code = "CONFLICT";
    message = "Resource already exists";
  }

  logger.error({ requestId: req.requestId, method: req.method, path: req.originalUrl, statusCode, code });
  res.status(statusCode).json({
    success: false,
    message,
    code,
    ...(process.env.NODE_ENV === "development" ? { detail: error instanceof Error ? error.message : undefined } : {})
  });
};
