import { Router } from "express";
import { login } from "./auth.controller";
import { registerEmployee } from "./employee/employee-auth.controller";
import { validateRequest } from "../../middlewares/validate-request";
import { employeeLoginSchema } from "./employee/employee-auth.validator";
import { registerEmployeeSchema } from "../employee/employee.validator";

export const authRouter = Router();

authRouter.post("/login", validateRequest(employeeLoginSchema), login);
authRouter.post("/register", validateRequest(registerEmployeeSchema), registerEmployee);
