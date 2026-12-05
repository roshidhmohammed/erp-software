export type EmployeeStatus = "invited" | "active" | "inactive";
export interface Employee { id: string; email: string; name?: string; department?: string; status: EmployeeStatus; createdAt: string }
export interface EmployeePage { items: Employee[]; page: number; pageSize: number; total: number; totalPages: number }
export interface EmployeeSummary { total: number; active: number; invited: number; departments: number }
export interface EmployeeQuery { page: number; pageSize: number; search: string; status: string }
export interface EmployeeInput { email: string; name?: string; department?: string }
