export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request") { super(400, "VALIDATION_ERROR", message); }
}
export class AuthenticationError extends AppError {
  constructor(message = "Authentication required") { super(401, "AUTHENTICATION_REQUIRED", message); }
}
export class AuthorizationError extends AppError {
  constructor(message = "Insufficient permissions") { super(403, "FORBIDDEN", message); }
}
export class NotFoundError extends AppError {
  constructor(message = "Resource not found") { super(404, "NOT_FOUND", message); }
}
export class ConflictError extends AppError {
  constructor(message = "Resource conflict") { super(409, "CONFLICT", message); }
}
export class RateLimitError extends AppError {
  constructor(message = "Too many requests") { super(429, "RATE_LIMITED", message); }
}
