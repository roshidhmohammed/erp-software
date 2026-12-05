import { Router } from "express";
import { login } from "./auth.controller";
import { validateRequest } from "../../middlewares/validate-request";
import { employeeLoginSchema } from "./employee/employee-auth.validator";

export const authRouter = Router();

authRouter.post("/login", validateRequest(employeeLoginSchema), login);
