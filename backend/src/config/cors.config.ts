import type { CorsOptions } from "cors";

export const trustedOrigins = [
  process.env.NODE_ENV === "production"
    ? "https://erp-software-sigma-seven.vercel.app"
    : "http://localhost:5173"
];

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || trustedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("Origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-Request-ID"]
};
