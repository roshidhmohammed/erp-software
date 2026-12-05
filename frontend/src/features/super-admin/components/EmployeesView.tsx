import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PortalLayout } from "../../../components/layouts/PortalLayout";
import { useEmployees } from "../hooks/useEmployees";
import { StatusBadge } from "./DashboardView";
import type { Employee, EmployeeInput } from "../types/employee.types";

const employeeSchema = z.object({ email: z.string().trim().email("Enter a valid work email"), name: z.string().trim().optional(), department: z.string().trim().optional() });
type EmployeeValues = z.infer<typeof employeeSchema>;

export function EmployeesView() {
  const [searchText, setSearchText] = useState(""); const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  const [modal, setModal] = useState<"create" | "edit" | "view" | null>(null); const [selected, setSelected] = useState<Employee | null>(null); const [notice, setNotice] = useState("");
  const { list, create, update, remove } = useEmployees({ page, pageSize: 8, search, status });
  const form = useForm<EmployeeValues>({ resolver: zodResolver(employeeSchema), defaultValues: { email: "", name: "", department: "" } });
  function openCreate() { setSelected(null); form.reset({ email: "", name: "", department: "" }); setNotice(""); setModal("create"); }
  function openEdit(employee: Employee) { setSelected(employee); form.reset({ email: employee.email, name: employee.name ?? "", department: employee.department ?? "" }); setNotice(""); setModal("edit"); }
  async function save(values: EmployeeValues) {
    const input: EmployeeInput = { email: values.email.trim().toLowerCase(), name: values.name || undefined, department: values.department || undefined };
    try { if (modal === "edit" && selected) await update.mutateAsync({ id: selected.id, input }); else await create.mutateAsync(input); setModal(null); }
    catch { setNotice("The employee could not be saved. Check the server connection and try again."); }
  }
  async function deleteEmployee(employee: Employee) {
    if (!window.confirm(`Delete ${employee.email}? This action cannot be undone.`)) return;
    try { await remove.mutateAsync(employee.id); setNotice("Employee removed."); } catch { setNotice("Employee could not be deleted. Try again."); }
  }
  const items = list.data?.items ?? []; const pages = list.data?.totalPages ?? 1;
  return <PortalLayout portal="super_admin"><div className="page-heading"><div><p className="eyebrow">PEOPLE DIRECTORY</p><h1>Employees</h1><p className="page-subtitle">Invite teammates and manage access to your workspace.</p></div><button className="button button-primary" onClick={openCreate}><Plus size={17} /> Add employee</button></div>
    {notice && <div className="inline-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={16} /></button></div>}
    <section className="panel directory-panel"><div className="directory-toolbar"><div className="search-form"><Search size={17} /><input aria-label="Search employees" placeholder="Search by name or email" value={searchText} onChange={(event) => setSearchText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { setPage(1); setSearch(searchText.trim()); } }} /><button className="search-submit" onClick={() => { setPage(1); setSearch(searchText.trim()); }}>Search</button></div><label className="sr-only" htmlFor="status-filter">Filter status</label><select id="status-filter" className="select-control" value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }}><option value="">All statuses</option><option value="active">Active</option><option value="invited">Invited</option><option value="inactive">Inactive</option></select></div>
      {list.isError && <div className="error-state" role="alert">Employee records could not be loaded. Check the API connection and refresh.</div>}
      {list.isLoading ? <div className="empty-state">Loading employee records…</div> : !items.length ? <div className="empty-state"><Users size={28} /><strong>No employees found</strong><span>Try another search or invite a teammate.</span><button className="button button-secondary" onClick={openCreate}>Add employee</button></div> : <><div className="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>STATUS</th><th>DATE ADDED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{items.map((employee) => <tr key={employee.id}><td><div className="person-cell"><div className="avatar table-avatar">{(employee.name || employee.email).slice(0, 1).toUpperCase()}</div><span><strong>{employee.name || "Pending registration"}</strong><small>{employee.email}</small></span></div></td><td>{employee.department || "—"}</td><td><StatusBadge status={employee.status} /></td><td>{new Date(employee.createdAt).toLocaleDateString()}</td><td><div className="row-actions"><button aria-label={`View ${employee.email}`} title="View details" onClick={() => { setSelected(employee); setModal("view"); }}><Eye size={16} /></button><button aria-label={`Edit ${employee.email}`} title="Edit employee" onClick={() => openEdit(employee)}><Pencil size={16} /></button><button aria-label={`Delete ${employee.email}`} title="Delete employee" onClick={() => void deleteEmployee(employee)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing {((page - 1) * 8) + 1}–{Math.min(page * 8, list.data?.total ?? 0)} of {list.data?.total ?? 0} employees</span><div className="pagination"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} aria-label="Previous page"><ArrowLeft size={15} /></button><span>Page <strong>{page}</strong> of <strong>{pages}</strong></span><button disabled={page >= pages} onClick={() => setPage((value) => value + 1)} aria-label="Next page"><ArrowRight size={15} /></button></div></div></>}
    </section>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="employee-dialog-title"><div className="modal-heading"><div><p className="eyebrow">EMPLOYEE RECORD</p><h2 id="employee-dialog-title">{modal === "view" ? "Employee details" : modal === "edit" ? "Edit employee" : "Invite an employee"}</h2></div><button className="icon-button" aria-label="Close" onClick={() => setModal(null)}><X size={19} /></button></div>
      {modal === "view" && selected ? <div className="detail-list"><div><span>Email</span><strong>{selected.email}</strong></div><div><span>Name</span><strong>{selected.name || "Not registered yet"}</strong></div><div><span>Department</span><strong>{selected.department || "—"}</strong></div><div><span>Status</span><StatusBadge status={selected.status} /></div><div><span>Added</span><strong>{new Date(selected.createdAt).toLocaleString()}</strong></div><p className="invite-note">Only administrator-authorized email addresses can complete employee registration.</p><button className="button button-secondary full-width" onClick={() => setModal(null)}>Close</button></div> : <form className="employee-form" onSubmit={(event) => void form.handleSubmit(save)(event)} noValidate>
        {notice && <div className="form-alert" role="alert">{notice}</div>}
        <label className="field-label" htmlFor="employee-email">Work email</label><input className={`text-input ${form.formState.errors.email ? "invalid" : ""}`} id="employee-email" type="email" placeholder="name@company.com" {...form.register("email")} />{form.formState.errors.email && <p className="field-error">{form.formState.errors.email.message}</p>}
        <label className="field-label" htmlFor="employee-name">Full name <span className="optional">Optional</span></label><input className="text-input" id="employee-name" placeholder="Alex Morgan" {...form.register("name")} />
        <label className="field-label" htmlFor="employee-department">Department <span className="optional">Optional</span></label><input className="text-input" id="employee-department" placeholder="People & Culture" {...form.register("department")} />
        <div className="invite-note"><Users size={16} /> An invitation will be created for this email. The employee can then finish registration.</div>
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="button button-primary" disabled={create.isPending || update.isPending}>{create.isPending || update.isPending ? "Saving…" : modal === "edit" ? "Save changes" : "Send invitation"}</button></div>
      </form>}</section></div>}
  </PortalLayout>;
}
