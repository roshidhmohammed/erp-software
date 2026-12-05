import { Router } from "express";
import { loginEmployee, refreshEmployee, meEmployee, logoutEmployee, logoutAllEmployee } from "./employee-auth.controller";
import { validateRequest } from "../../../middlewares/validate-request";
import { employeeLoginSchema } from "./employee-auth.validator";
import { authenticateEmployee } from "../../../middlewares/authenticate-employee";

export const employeeAuthRouter = Router();

employeeAuthRouter.post("/login", validateRequest(employeeLoginSchema), loginEmployee);
employeeAuthRouter.post("/refresh", refreshEmployee);
employeeAuthRouter.get("/me", authenticateEmployee, meEmployee);
employeeAuthRouter.post("/logout", authenticateEmployee, logoutEmployee);
employeeAuthRouter.post("/logout-all", authenticateEmployee, logoutAllEmployee);
