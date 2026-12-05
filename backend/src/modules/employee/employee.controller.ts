import type { RequestHandler } from "express";
import { EmployeeService } from "./employee.service";
import { success } from "../../shared/responses/api-response";

const service = new EmployeeService();

export const createEmployee: RequestHandler = async (req, res, next) => {
  try {
    const employee = await service.invite(req.body.email);
    res.status(201).json(success("Employee invitation created", { employee }));
  } catch (error) { next(error); }
};

export const listEmployees: RequestHandler = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Math.min(Number(req.query.limit || 20), 100);
    res.status(200).json(success("Employees", await service.list(page, limit)));
  } catch (error) { next(error); }
};

export const getEmployee: RequestHandler = async (req, res, next) => {
  try {
    res.status(200).json(success("Employee", { employee: await service.get(String(req.params.id)) }));
  } catch (error) { next(error); }
};

export const updateEmployee: RequestHandler = async (req, res, next) => {
  try {
    res.status(200).json(success("Employee updated", { employee: await service.update(String(req.params.id), req.body) }));
  } catch (error) { next(error); }
};

export const deleteEmployee: RequestHandler = async (req, res, next) => {
  try {
    await service.delete(String(req.params.id));
    res.status(200).json(success("Employee deleted"));
  } catch (error) { next(error); }
};
