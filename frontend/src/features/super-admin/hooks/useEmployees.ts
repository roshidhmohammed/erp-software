import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { employeeService } from "../services/employee.service";
import type { EmployeeInput, EmployeeQuery } from "../types/employee.types";

export function useEmployees(query: EmployeeQuery) {
  const client = useQueryClient();
  const list = useQuery({ queryKey: ["employees", query], queryFn: () => employeeService.list(query) });
  const create = useMutation({ mutationFn: (input: EmployeeInput) => employeeService.create(input), onSuccess: () => client.invalidateQueries({ queryKey: ["employees"] }) });
  const update = useMutation({ mutationFn: ({ id, input }: { id: string; input: EmployeeInput }) => employeeService.update(id, input), onSuccess: () => client.invalidateQueries({ queryKey: ["employees"] }) });
  const remove = useMutation({ mutationFn: (id: string) => employeeService.remove(id), onSuccess: () => client.invalidateQueries({ queryKey: ["employees"] }) });
  return { list, create, update, remove };
}

export function useEmployeeSummary() {
  return useQuery({ queryKey: ["employees", "summary"], queryFn: () => employeeService.summary() });
}
