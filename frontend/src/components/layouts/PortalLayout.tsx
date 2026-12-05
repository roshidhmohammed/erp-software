import { LayoutDashboard, Users, LogOut, PanelLeftClose } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/store/hooks";
import { signOut } from "../../features/auth/store/auth-slice";
import { ROUTES } from "../../constants/route.constants";
import type { PropsWithChildren } from "react";

export function PortalLayout({
  children,
  portal,
}: PropsWithChildren<{ portal: "super_admin" | "employee" }>) {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const admin = portal === "super_admin";
  async function logout() {
    await dispatch(signOut(portal));
    navigate(admin ? ROUTES.superAdminLogin : ROUTES.employeeLogin, {
      replace: true,
    });
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">N</span>
          <span>
            northstar<span className="brand-sub">PEOPLE OPERATIONS</span>
          </span>
          <button
            className="icon-button sidebar-toggle"
            aria-label="Collapse navigation"
          >
            <PanelLeftClose size={18} />
          </button>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {admin ? (
            <>
              <NavLink
                to={ROUTES.superAdminDashboard}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <LayoutDashboard size={18} /> Overview
              </NavLink>
              <NavLink
                to={ROUTES.employees}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Users size={18} /> Employees
              </NavLink>
            </>
          ) : (
            <NavLink
              to={ROUTES.employeeDashboard}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <LayoutDashboard size={18} /> My dashboard
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {(user?.name ?? user?.email ?? "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="profile-copy">
              <strong>
                {user?.name ?? (admin ? "Administrator" : "Team member")}
              </strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button className="logout-button" onClick={() => void logout()}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <section className="main-column">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <span className="crumb-divider">/</span>
            <strong>{admin ? "Administration" : "My workspace"}</strong>
          </div>
          <div className="topbar-right">
            <span className="secure-label">
              <span className="secure-dot" /> Secure workspace
            </span>
            <div className="avatar small">
              {(user?.name ?? user?.email ?? "U").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="content">{children}</main>
      </section>
    </div>
  );
}
