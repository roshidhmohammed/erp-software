import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../app/store/hooks";
import { ROUTES } from "../constants/route.constants";
import { LoadingScreen } from "../components/feedback/LoadingScreen";

export function SuperAdminProtectedRoute() {
  const { user, isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);
  const location = useLocation();
  if (!isInitialized) return <LoadingScreen label="Restoring administrator session" />;
  if (!isAuthenticated || !user) return <Navigate to={ROUTES.superAdminLogin} replace state={{ from: location }} />;
  if (user.role !== "super_admin") return <Navigate to={ROUTES.employeeDashboard} replace />;
  return <Outlet />;
}

export function EmployeeProtectedRoute() {
  const { user, isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);
  const location = useLocation();
  if (!isInitialized) return <LoadingScreen label="Restoring employee session" />;
  if (!isAuthenticated || !user) return <Navigate to={ROUTES.employeeLogin} replace state={{ from: location }} />;
  if (user.role !== "employee") return <Navigate to={ROUTES.superAdminDashboard} replace />;
  return <Outlet />;
}
