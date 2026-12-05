import { apiClient } from "../../../lib/axios/axios-instance";
import type { Employee, EmployeeInput, EmployeePage, EmployeeQuery, EmployeeSummary } from "../types/employee.types";

interface EmployeeApiRecord {
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  department?: string;
  registrationStatus: string;
  status?: Employee["status"];
  createdAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

interface EmployeeListApiResponse {
  success: boolean;
  message: string;
  data: {
    items: EmployeeApiRecord[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  };
}

function toEmployeeStatus(status: string): Employee["status"] {
  if (status === "active" || status === "registered") return "active";
  if (status === "inactive") return "inactive";
  return "invited";
}

function toEmployee(item: EmployeeApiRecord): Employee {
  return {
    id: item._id,
    email: item.email,
    name: [item.firstName, item.lastName].filter(Boolean).join(" ") || undefined,
    department: item.department,
    status: item.status ?? toEmployeeStatus(item.registrationStatus),
    createdAt: item.createdAt,
  };
}

export const employeeService = {
  async list(query: EmployeeQuery): Promise<EmployeePage> {
    const { data: response } = await apiClient.get<EmployeeListApiResponse>("/admin/employees", {
      params: {
        page: query.page,
        limit: query.pageSize,
        ...(query.search ? { search: query.search } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    });
    const pagination = response.data.pagination;
    return {
      items: response.data.items.map(toEmployee),
      page: pagination.page,
      pageSize: pagination.limit,
      total: pagination.total,
      totalPages: pagination.totalPages,
    };
  },
  async summary(): Promise<EmployeeSummary> {
    const { data } = await apiClient.get<ApiEnvelope<EmployeeSummary>>("/admin/employees/summary");
    return data.data;
  },
  async create(input: EmployeeInput): Promise<Employee> {
    const { data } = await apiClient.post<ApiEnvelope<{ employee: EmployeeApiRecord }>>("/admin/employees", input);
    return toEmployee(data.data.employee);
  },
  async update(id: string, input: EmployeeInput): Promise<Employee> {
    const { data } = await apiClient.patch<ApiEnvelope<{ employee: EmployeeApiRecord }>>(
      `/admin/employees/${encodeURIComponent(id)}`,
      input,
    );
    return toEmployee(data.data.employee);
  },
  async remove(id: string): Promise<void> { await apiClient.delete(`/admin/employees/${encodeURIComponent(id)}`); },
};
