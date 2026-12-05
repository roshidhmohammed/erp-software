import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../app/store/hooks";
import { ROUTES } from "../constants/route.constants";
import { LoadingScreen } from "../components/feedback/LoadingScreen";

function RoleGuard({ role }: { role: "super_admin" | "employee" }) {
  const { user, isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);
  const location = useLocation();
  if (!isInitialized) return <LoadingScreen label="Restoring your secure session" />;
  if (!isAuthenticated || !user) return <Navigate to={role === "super_admin" ? ROUTES.superAdminLogin : ROUTES.employeeLogin} replace state={{ from: location }} />;
  if (user.role !== role) return <Navigate to={user.role === "super_admin" ? ROUTES.superAdminDashboard : ROUTES.employeeDashboard} replace />;
  return <Outlet />;
}

export function SuperAdminProtectedRoute() { return <RoleGuard role="super_admin" />; }
export function EmployeeProtectedRoute() { return <RoleGuard role="employee" />; }
