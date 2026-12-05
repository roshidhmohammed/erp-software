import { Router } from "express";
import { loginEmployee, registerEmployee, refreshEmployee, meEmployee, logoutEmployee, logoutAllEmployee } from "./employee-auth.controller";
import { validateRequest } from "../../../middlewares/validate-request";
import { employeeLoginSchema } from "./employee-auth.validator";
import { authenticateEmployee } from "../../../middlewares/authenticate-employee";
import { registerEmployeeSchema } from "../../employee/employee.validator";

export const employeeAuthRouter = Router();

employeeAuthRouter.post("/login", validateRequest(employeeLoginSchema), loginEmployee);
employeeAuthRouter.post("/register", validateRequest(registerEmployeeSchema), registerEmployee);
employeeAuthRouter.post("/refresh", refreshEmployee);
employeeAuthRouter.get("/me", authenticateEmployee, meEmployee);
employeeAuthRouter.post("/logout", authenticateEmployee, logoutEmployee);
employeeAuthRouter.post("/logout-all", authenticateEmployee, logoutAllEmployee);
