import { Router } from "express";
import { authenticateSuperAdmin } from "../../middlewares/authenticate-super-admin";
import { authorizePermission } from "../../middlewares/authorize-permission";
import { authorizeRole } from "../../middlewares/authorize-role";
import { validateRequest } from "../../middlewares/validate-request";
import { inviteEmployeeSchema, updateEmployeeSchema, employeeIdSchema } from "./employee.validator";
import { createEmployee, listEmployees, employeeSummary, getEmployee, updateEmployee, deleteEmployee } from "./employee.controller";

export const employeeRouter = Router();

employeeRouter.use(authenticateSuperAdmin);
employeeRouter.use(authorizeRole("super-admin"));
employeeRouter.get("/", authorizePermission("admin:manage-employees"), listEmployees);
employeeRouter.get("/summary", authorizePermission("admin:manage-employees"), employeeSummary);
employeeRouter.post("/", authorizePermission("admin:manage-employees"), validateRequest(inviteEmployeeSchema), createEmployee);
employeeRouter.get("/:id", authorizePermission("admin:manage-employees"), validateRequest(employeeIdSchema), getEmployee);
employeeRouter.patch("/:id", authorizePermission("admin:manage-employees"), validateRequest(updateEmployeeSchema), updateEmployee);
employeeRouter.delete("/:id", authorizePermission("admin:manage-employees"), validateRequest(employeeIdSchema), deleteEmployee);
