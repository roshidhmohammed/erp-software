import { apiClient } from "../../../lib/axios/axios-instance";
import type { Employee, EmployeeInput, EmployeePage, EmployeeQuery, EmployeeSummary } from "../types/employee.types";

export const employeeService = {
  async list(query: EmployeeQuery): Promise<EmployeePage> {
    const { data } = await apiClient.get<EmployeePage>("/admin/employees", { params: query }); return data;
  },
  async summary(): Promise<EmployeeSummary> {
    const { data } = await apiClient.get<EmployeeSummary>("/admin/employees/summary"); return data;
  },
  async create(input: EmployeeInput): Promise<Employee> { const { data } = await apiClient.post<Employee>("/admin/employees", input); return data; },
  async update(id: string, input: EmployeeInput): Promise<Employee> { const { data } = await apiClient.patch<Employee>(`/admin/employees/${encodeURIComponent(id)}`, input); return data; },
  async remove(id: string): Promise<void> { await apiClient.delete(`/admin/employees/${encodeURIComponent(id)}`); },
};
