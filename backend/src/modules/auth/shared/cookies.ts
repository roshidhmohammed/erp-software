import type { Response } from "express";
import { cookieBase } from "../../../config/cookie.config";
import { parseDuration } from "./duration";

export function setEmployeeCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie("employee_access_token", accessToken, {
    ...cookieBase,
    maxAge: parseDuration(process.env.EMPLOYEE_ACCESS_TOKEN_EXPIRES_IN || "10m")
  });
  res.cookie("employee_refresh_token", refreshToken, {
    ...cookieBase,
    path: "/api/v1/auth/employee",
    maxAge: parseDuration(process.env.EMPLOYEE_REFRESH_TOKEN_EXPIRES_IN || "7d")
  });
}

export function clearEmployeeCookies(res: Response) {
  res.clearCookie("employee_access_token", { ...cookieBase, path: "/" });
  res.clearCookie("employee_refresh_token", { ...cookieBase, path: "/api/v1/auth/employee" });
}

export function setAdminCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie("admin_access_token", accessToken, {
    ...cookieBase,
    maxAge: parseDuration(process.env.ADMIN_ACCESS_TOKEN_EXPIRES_IN || "5m")
  });
  res.cookie("admin_refresh_token", refreshToken, {
    ...cookieBase,
    path: "/api/v1/auth/super-admin",
    maxAge: parseDuration(process.env.ADMIN_REFRESH_TOKEN_EXPIRES_IN || "1d")
  });
}

export function clearAdminCookies(res: Response) {
  res.clearCookie("admin_access_token", { ...cookieBase, path: "/" });
  res.clearCookie("admin_refresh_token", { ...cookieBase, path: "/api/v1/auth/super-admin" });
}
