import { ArrowUpRight, BriefcaseBusiness, Clock3, UserCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PortalLayout } from "../../../components/layouts/PortalLayout";
import { ROUTES } from "../../../constants/route.constants";
import { useEmployeeSummary, useEmployees } from "../hooks/useEmployees";

export function DashboardView() {
  const { list } = useEmployees({ page: 1, pageSize: 5, search: "", status: "" });
  const employees = list.data?.items ?? [];
  const summary = useEmployeeSummary();
  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "2-digit", year: "numeric" }).format(new Date()).toUpperCase();
  return <PortalLayout portal="super_admin"><div className="page-heading"><div><p className="eyebrow">{today}</p><h1>Good morning, Admin <span className="wave">✳</span></h1><p className="page-subtitle">Here’s what’s happening with your people today.</p></div><Link className="button button-primary" to={ROUTES.employees}>Manage employees <ArrowUpRight size={16} /></Link></div>
    {(list.isError || summary.isError) && <div className="form-alert" role="alert">Dashboard data is unavailable. Check the API connection and try again.</div>}
    <section className="metric-grid" aria-label="Employee summary">
      <Metric icon={<Users size={19} />} label="Total employees" value={summary.data?.total} note="Across your organization" tone="blue" />
      <Metric icon={<UserCheck size={19} />} label="Active accounts" value={summary.data?.active} note="Currently registered" tone="green" />
      <Metric icon={<Clock3 size={19} />} label="Invitations pending" value={summary.data?.invited} note="Awaiting registration" tone="amber" />
      <Metric icon={<BriefcaseBusiness size={19} />} label="Departments" value={summary.data?.departments} note="Organization structure" tone="violet" />
    </section>
    <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent employees</h2><p>Latest people added to your workspace</p></div><Link className="text-link" to={ROUTES.employees}>View all <span aria-hidden="true">→</span></Link></div>
      {list.isLoading ? <div className="empty-state">Loading employees…</div> : employees.length ? <div className="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>STATUS</th><th>ADDED</th></tr></thead><tbody>{employees.map((employee) => <tr key={employee.id}><td><div className="person-cell"><div className="avatar table-avatar">{(employee.name || employee.email).slice(0, 1).toUpperCase()}</div><span><strong>{employee.name || "Pending registration"}</strong><small>{employee.email}</small></span></div></td><td>{employee.department || "—"}</td><td><StatusBadge status={employee.status} /></td><td>{new Date(employee.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <div className="empty-state"><Users size={26} /><strong>No employees yet</strong><span>Invite your first teammate to get started.</span><Link className="button button-secondary" to={ROUTES.employees}>Add employee</Link></div>}
    </section>
    <div className="dashboard-note"><span className="note-icon">✦</span><span><strong>Your workspace is ready to grow.</strong> Invite your team and manage their access from one place.</span><Link to={ROUTES.employees}>Invite someone <ArrowUpRight size={15} /></Link></div>
  </PortalLayout>;
}
function Metric({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value?: number | string; note: string; tone: string }) {
  return <article className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><span className="metric-label">{label}</span><strong className="metric-value">{value === undefined ? <span className="skeleton-value" /> : value}</strong><span className="metric-note">{note}</span></article>;
}
export function StatusBadge({ status }: { status: string }) { return <span className={`status-badge ${status}`}><i />{status === "active" ? "Active" : status === "invited" ? "Invited" : "Inactive"}</span>; }
