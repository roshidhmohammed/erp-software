import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { corsOptions } from "./config/cors.config";
import { apiRouter } from "./routes";
import { authRouter } from "./modules/auth/auth.routes";
import { employeeRouter } from "./modules/employee/employee.routes";
import { healthRouter } from "./modules/health/health.routes";
import { requestId } from "./middlewares/request-id";
import { errorHandler } from "./middlewares/error-handler";
import { notFound } from "./middlewares/not-found";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", false);
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ extended: false, limit: "5mb" }));
  app.use(cookieParser());
  app.use(requestId);
  app.use("/health", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/admin/employees", employeeRouter);
  app.use("/api/v1", apiRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
