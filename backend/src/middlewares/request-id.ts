import type { RequestHandler } from "express";
import crypto from "crypto";

export const requestId: RequestHandler = (req, res, next) => {
  const id = typeof req.headers["x-request-id"] === "string"
    ? req.headers["x-request-id"]
    : crypto.randomUUID();
  req.requestId = id;
  res.setHeader("X-Request-ID", id);
  next();
};
