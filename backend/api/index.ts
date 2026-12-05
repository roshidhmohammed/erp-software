import type { RequestHandler } from "express";
import { createApp } from "../src/app";
import { validateJwtConfig } from "../src/config/jwt.config";
import { connectDatabase } from "../src/infrastructure/database/mongoose.connection";
import { logger } from "../src/infrastructure/logging/logger";

const app = createApp();
let databaseConnection: Promise<void> | undefined;

function ensureDatabaseConnection(): Promise<void> {
  if (!databaseConnection) {
    databaseConnection = connectDatabase().catch((error: unknown) => {
      databaseConnection = undefined;
      throw error;
    });
  }
  return databaseConnection;
}

const handler: RequestHandler = async (req, res) => {
  try {
    validateJwtConfig();
    await ensureDatabaseConnection();
    app(req, res);
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : "Unknown serverless startup error" },
      "Vercel request initialization failed"
    );
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "An unexpected error occurred",
        code: "INTERNAL_ERROR"
      });
    }
  }
};

export default handler;
