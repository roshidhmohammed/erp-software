import type { CorsOptions } from "cors";

export const trustedOrigins = [
  process.env.EMPLOYEE_PORTAL_URL,
  process.env.ADMIN_PORTAL_URL
].filter((origin): origin is string => Boolean(origin));

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || trustedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("Origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-Request-ID"]
};
