import type { RequestHandler } from "express";
import { EmployeeAuthService } from "./employee-auth.service";
import { EmployeeService } from "../../employee/employee.service";
import { setEmployeeCookies, clearEmployeeCookies } from "../shared/cookies";
import { success } from "../../../shared/responses/api-response";

const service = new EmployeeAuthService();
const employeeService = new EmployeeService();

export const registerEmployee: RequestHandler = async (req, res, next) => {
  try {
    await employeeService.register(req.body);
    const result = await service.login(req.body.email, req.body.password);
    setEmployeeCookies(res, result.accessToken, result.refreshToken);
    res.status(201).json(success("Registration successful", { user: result.user }));
  } catch (error) { next(error); }
};

export const loginEmployee: RequestHandler = async (req, res, next) => {
  try {
    const result = await service.login(req.body.email, req.body.password);
    setEmployeeCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json(success("Login successful", { user: result.user }));
  } catch (error) { next(error); }
};

export const refreshEmployee: RequestHandler = async (req, res, next) => {
  try {
    const result = await service.refresh(req.cookies.employee_refresh_token);
    setEmployeeCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json(success("Session refreshed"));
  } catch (error) { next(error); }
};

export const meEmployee: RequestHandler = async (req, res, next) => {
  try {
    const user = await service.me(req.auth!.userId);
    res.status(200).json(success("Employee profile", { user }));
  } catch (error) { next(error); }
};

export const logoutEmployee: RequestHandler = async (req, res, next) => {
  try {
    await service.logout(req.auth!.sessionId);
    clearEmployeeCookies(res);
    res.status(200).json(success("Logout successful"));
  } catch (error) { next(error); }
};

export const logoutAllEmployee: RequestHandler = async (req, res, next) => {
  try {
    await service.logoutAll(req.auth!.userId);
    clearEmployeeCookies(res);
    res.status(200).json(success("Logged out from all devices"));
  } catch (error) { next(error); }
};
