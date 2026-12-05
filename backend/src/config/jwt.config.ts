export const jwtConfig = {
  employee: {
    accessSecret: process.env.EMPLOYEE_ACCESS_TOKEN_SECRET || "",
    refreshSecret: process.env.EMPLOYEE_REFRESH_TOKEN_SECRET || "",
    accessExpiresIn: process.env.EMPLOYEE_ACCESS_TOKEN_EXPIRES_IN || "10m",
    refreshExpiresIn: process.env.EMPLOYEE_REFRESH_TOKEN_EXPIRES_IN || "7d",
    issuer: "employee-auth",
    audience: "employee-portal"
  },
  admin: {
    accessSecret: process.env.ADMIN_ACCESS_TOKEN_SECRET || "",
    refreshSecret: process.env.ADMIN_REFRESH_TOKEN_SECRET || "",
    accessExpiresIn: process.env.ADMIN_ACCESS_TOKEN_EXPIRES_IN || "5m",
    refreshExpiresIn: process.env.ADMIN_REFRESH_TOKEN_EXPIRES_IN || "1d",
    issuer: "admin-auth",
    audience: "admin-portal"
  }
} as const;

export function validateJwtConfig(): void {
  const secrets = [
    ["EMPLOYEE_ACCESS_TOKEN_SECRET", jwtConfig.employee.accessSecret],
    ["EMPLOYEE_REFRESH_TOKEN_SECRET", jwtConfig.employee.refreshSecret],
    ["ADMIN_ACCESS_TOKEN_SECRET", jwtConfig.admin.accessSecret],
    ["ADMIN_REFRESH_TOKEN_SECRET", jwtConfig.admin.refreshSecret]
  ] as const;

  const invalid = secrets
    .filter(([, secret]) => secret.length < 32)
    .map(([name]) => name);

  if (invalid.length > 0) {
    throw new Error(`JWT secrets must be set to at least 32 characters: ${invalid.join(", ")}`);
  }

  const configuredValues = secrets.map(([, secret]) => secret);
  if (new Set(configuredValues).size !== configuredValues.length) {
    throw new Error("Each employee/admin access and refresh JWT secret must be unique");
  }
}
