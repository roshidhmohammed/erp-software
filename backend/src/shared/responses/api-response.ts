const excludedResponseFields = new Set(["isActive", "roles", "permissions", "passwordHash"]);

function sanitizeResponseData(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeResponseData);
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return value;

  const toJSON = Reflect.get(value, "toJSON");
  if (typeof toJSON === "function") {
    const jsonValue: unknown = toJSON.call(value);
    if (jsonValue !== value) return sanitizeResponseData(jsonValue);
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !excludedResponseFields.has(key))
      .map(([key, item]) => [key, sanitizeResponseData(item)])
  );
}

export function success(message: string, data?: unknown) {
  return {
    success: true,
    message,
    ...(data === undefined ? {} : { data: sanitizeResponseData(data) })
  };
}
