import type { RequestHandler } from "express";
import { AuthService } from "./auth.service";
import { setAdminCookies, setEmployeeCookies } from "./shared/cookies";
import { success } from "../../shared/responses/api-response";

const service = new AuthService();

export const login: RequestHandler = async (req, res, next) => {
  try {
    const result = await service.login(req.body.email, req.body.password);
    if (result.portal === "admin") {
      setAdminCookies(res, result.accessToken, result.refreshToken);
    } else {
      setEmployeeCookies(res, result.accessToken, result.refreshToken);
    }
    res.status(200).json(success("Login successful", {
      user: result.user,
      portal: result.portal
    }));
  } catch (error) {
    next(error);
  }
};
