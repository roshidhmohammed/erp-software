import type { CookieOptions } from "express";

const sameSite = process.env.COOKIE_SAME_SITE === "strict" ||
  process.env.COOKIE_SAME_SITE === "none"
  ? process.env.COOKIE_SAME_SITE
  : "lax";

export const cookieBase: CookieOptions = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
  sameSite,
  domain: process.env.COOKIE_DOMAIN || undefined,
  path: "/"
};
