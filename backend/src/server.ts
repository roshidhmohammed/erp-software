import { createApp } from "./app";
import { validateJwtConfig } from "./config/jwt.config";
import { connectDatabase } from "./infrastructure/database/mongoose.connection";
import { logger } from "./infrastructure/logging/logger";

async function bootstrap() {
  validateJwtConfig();
  await connectDatabase();
  const app = createApp();
  const port = Number(process.env.PORT || 8000);
  await new Promise<void>((resolve, reject) => {
    const server = app.listen(port, () => resolve());
    server.once("error", reject);
  });
  logger.info({ port }, "ERP backend started");
}

bootstrap().catch((error) => {
  logger.fatal({ error: error instanceof Error ? error.message : "Unknown startup error" }, "Startup failed");
  process.exit(1);
});
