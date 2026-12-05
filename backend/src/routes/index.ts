import { Router } from "express";
import { employeeAuthRouter } from "../modules/auth/employee/employee-auth.routes";
import { superAdminAuthRouter } from "../modules/auth/super-admin/super-admin-auth.routes";
import { employeeRouter } from "../modules/employee/employee.routes";

export const apiRouter = Router();
apiRouter.use("/auth/employee", employeeAuthRouter);
apiRouter.use("/auth/super-admin", superAdminAuthRouter);
apiRouter.use("/employees", employeeRouter);
