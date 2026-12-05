import { Router } from "express";
import mongoose from "mongoose";
import { success } from "../../shared/responses/api-response";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  if (!databaseConnected) {
    return res.status(503).json({
      success: false,
      message: "Service unavailable",
      code: "DATABASE_UNAVAILABLE"
    });
  }

  return res.status(200).json(success("Service healthy", {
    status: "ok",
    database: "connected"
  }));
});
