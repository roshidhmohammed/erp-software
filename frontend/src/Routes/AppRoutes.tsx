import { useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAppDispatch } from "../app/store/hooks";
import { restoreSession, setUser } from "../features/auth/store/auth-slice";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { RegisterPage } from "../features/auth/pages/RegisterPage";
import { DashboardPage } from "../features/super-admin/pages/DashboardPage";
import { EmployeesPage } from "../features/super-admin/pages/EmployeesPage";
import { EmployeeDashboardPage } from "../features/employees/pages/EmployeeDashboardPage";
import { ROUTES } from "../constants/route.constants";
import { SuperAdminProtectedRoute, EmployeeProtectedRoute } from "./ProtectedRoutes";

export function AppRoutes() {
  const dispatch = useAppDispatch();
  const restored = useRef(false);
  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      const portal = window.location.pathname.startsWith(ROUTES.employeeBase)
        ? "employee"
        : "super_admin";
      void dispatch(restoreSession(portal));
    }
    const handleUnauthorized = () => dispatch(setUser(null));
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [dispatch]);

  return <BrowserRouter><Routes>
    <Route path={ROUTES.home} element={<Navigate to={ROUTES.superAdminLogin} replace />} />
    <Route path={ROUTES.superAdminLogin} element={<LoginPage portal="super_admin" />} />
    <Route path={ROUTES.employeeLogin} element={<LoginPage portal="employee" />} />
    <Route path={ROUTES.employeeRegister} element={<RegisterPage />} />
    <Route path={ROUTES.superAdminBase} element={<SuperAdminProtectedRoute />}>
      <Route path={ROUTES.superAdminDashboard} element={<DashboardPage />} />
      <Route path={ROUTES.employees} element={<EmployeesPage />} />
    </Route>
    <Route path={ROUTES.employeeBase} element={<EmployeeProtectedRoute />}>
      <Route path={ROUTES.employeeDashboard} element={<EmployeeDashboardPage />} />
    </Route>
    <Route path="*" element={<main className="center-screen"><div className="card"><h1>Page not found</h1><a className="text-link" href={ROUTES.home}>Return to sign in</a></div></main>} />
  </Routes></BrowserRouter>;
}
