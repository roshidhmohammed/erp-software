import type { RequestHandler } from "express";
import { SuperAdminAuthService } from "./super-admin-auth.service";
import { setAdminCookies, clearAdminCookies } from "../shared/cookies";
import { success } from "../../../shared/responses/api-response";

const service = new SuperAdminAuthService();

export const loginSuperAdmin: RequestHandler = async (req, res, next) => {
  try {
    const result = await service.login(req.body.email, req.body.password);
    setAdminCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json(success("Login successful", { user: result.user }));
  } catch (error) { next(error); }
};

export const refreshSuperAdmin: RequestHandler = async (req, res, next) => {
  try {
    const result = await service.refresh(req.cookies.admin_refresh_token);
    setAdminCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json(success("Session refreshed"));
  } catch (error) { next(error); }
};

export const meSuperAdmin: RequestHandler = async (req, res, next) => {
  try {
    const user = await service.me(req.auth!.userId);
    res.status(200).json(success("Super admin profile", { user }));
  } catch (error) { next(error); }
};

export const logoutSuperAdmin: RequestHandler = async (req, res, next) => {
  try {
    await service.logout(req.auth!.sessionId);
    clearAdminCookies(res);
    res.status(200).json(success("Logout successful"));
  } catch (error) { next(error); }
};

export const logoutAllSuperAdmin: RequestHandler = async (req, res, next) => {
  try {
    await service.logoutAll(req.auth!.userId);
    clearAdminCookies(res);
    res.status(200).json(success("Logged out from all devices"));
  } catch (error) { next(error); }
};
