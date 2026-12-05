import { Router } from "express";
import { loginSuperAdmin, refreshSuperAdmin, meSuperAdmin, logoutSuperAdmin, logoutAllSuperAdmin } from "./super-admin-auth.controller";
import { validateRequest } from "../../../middlewares/validate-request";
import { superAdminLoginSchema } from "./super-admin-auth.validator";
import { authenticateSuperAdmin } from "../../../middlewares/authenticate-super-admin";

export const superAdminAuthRouter = Router();

superAdminAuthRouter.post("/login", validateRequest(superAdminLoginSchema), loginSuperAdmin);
superAdminAuthRouter.post("/refresh", refreshSuperAdmin);
superAdminAuthRouter.get("/me", authenticateSuperAdmin, meSuperAdmin);
superAdminAuthRouter.post("/logout", authenticateSuperAdmin, logoutSuperAdmin);
superAdminAuthRouter.post("/logout-all", authenticateSuperAdmin, logoutAllSuperAdmin);
